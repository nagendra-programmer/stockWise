
import pool from '../config/db.js';

// Create Sales Order
export const createSalesOrder = async (req, res) => {
    const { customer_name, customer_phone, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: 'Please provide products for the sale.'
        });
    }

    if (
        customer_name !== undefined &&
        customer_name !== null &&
        typeof customer_name !== 'string'
    ) {
        return res.status(400).json({
            message: 'Invalid customer name.'
        });
    }

    if (
        customer_phone !== undefined &&
        customer_phone !== null &&
        typeof customer_phone !== 'string'
    ) {
        return res.status(400).json({
            message: 'Invalid customer phone.'
        });
    }

    const productIds = [];

    for (const item of items) {
        if (
            !Number.isInteger(Number(item.product_id)) ||
            Number(item.product_id) <= 0 ||
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) <= 0 ||
            !Number.isFinite(Number(item.unit_price)) ||
            Number(item.unit_price) <= 0
        ) {
            return res.status(400).json({
                message: 'Please provide valid product details.'
            });
        }

        productIds.push(Number(item.product_id));
    }

    if (new Set(productIds).size !== productIds.length) {
        return res.status(400).json({
            message: 'Duplicate products are not allowed in a sale.'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        // Lock and validate selected products.
        const [products] = await connection.query(
            `SELECT id
             FROM products
             WHERE id IN (?)
             AND user_id = ?
             AND is_active = TRUE
             ORDER BY id
             FOR UPDATE`,
            [productIds, req.user.id]
        );

        if (products.length !== productIds.length) {
            const error = new Error(
                'One or more products are inactive or not found.'
            );
            error.statusCode = 400;
            throw error;
        }

        // Lock available inventory records.
        const [inventoryItems] = await connection.query(
            `SELECT product_id, quantity_on_hand
             FROM inventory
             WHERE product_id IN (?)
             ORDER BY product_id
             FOR UPDATE`,
            [productIds]
        );

        // Validate available stock before creating the sale.
        for (const item of items) {
            const productId = Number(item.product_id);

            const inventoryItem = inventoryItems.find(
                existingItem =>
                    existingItem.product_id === productId
            );

            const availableQuantity = inventoryItem
                ? inventoryItem.quantity_on_hand
                : 0;

            if (Number(item.quantity) > availableQuantity) {
                const error = new Error(
                    `Insufficient stock for product ID ${productId}. Available quantity: ${availableQuantity}.`
                );
                error.statusCode = 400;
                throw error;
            }
        }

        // Calculate total amount on the server.
        const totalAmount = Number(
            items.reduce(
                (total, item) =>
                    total +
                    Number(item.quantity) * Number(item.unit_price),
                0
            ).toFixed(2)
        );

        const salesOrderNumber =
            `SO-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

        // Create sales order.
        const [salesResult] = await connection.query(
            `INSERT INTO sales_orders
            (
                user_id,
                sales_order_number,
                customer_name,
                customer_phone,
                total_amount
            )
            VALUES (?, ?, ?, ?, ?)`,
            [
                req.user.id,
                salesOrderNumber,
                customer_name?.trim() || null,
                customer_phone?.trim() || null,
                totalAmount
            ]
        );

        const salesOrderId = salesResult.insertId;

        // Save sale items and deduct inventory.
        for (const item of items) {
            const productId = Number(item.product_id);
            const quantity = Number(item.quantity);
            const unitPrice = Number(item.unit_price);

            await connection.query(
                `INSERT INTO sales_order_items
                (
                    sales_order_id,
                    product_id,
                    quantity,
                    unit_price
                )
                VALUES (?, ?, ?, ?)`,
                [
                    salesOrderId,
                    productId,
                    quantity,
                    unitPrice
                ]
            );

            const [updateResult] = await connection.query(
                `UPDATE inventory
                 SET quantity_on_hand = quantity_on_hand - ?
                 WHERE product_id = ?
                 AND quantity_on_hand >= ?`,
                [quantity, productId, quantity]
            );

            if (updateResult.affectedRows !== 1) {
                const error = new Error(
                    `Unable to update inventory for product ID ${productId}.`
                );
                error.statusCode = 400;
                throw error;
            }
        }

        await connection.commit();
        transactionStarted = false;

        return res.status(201).json({
            message: 'Sales order created and inventory updated successfully.',
            salesOrder: {
                id: salesOrderId,
                sales_order_number: salesOrderNumber,
                customer_name: customer_name?.trim() || null,
                customer_phone: customer_phone?.trim() || null,
                total_amount: totalAmount,
                items
            }
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('Error creating sales order:', error);

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Failed to create sales order.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};




// Get Sales Order by ID
export const getSalesOrderById = async (req, res) => {
    const salesOrderId = Number(req.params.id);

    if (!Number.isInteger(salesOrderId) || salesOrderId <= 0) {
        return res.status(400).json({
            message: 'Invalid sales order ID.'
        });
    }

    try {
        const [salesOrders] = await pool.query(
            `SELECT
                id,
                sales_order_number,
                customer_name,
                customer_phone,
                sale_date,
                total_amount
             FROM sales_orders
             WHERE id = ? AND user_id = ?`,
            [salesOrderId, req.user.id]
        );

        if (salesOrders.length === 0) {
            return res.status(404).json({
                message: 'Sales order not found.'
            });
        }

        const [items] = await pool.query(
            `SELECT
                soi.product_id,
                p.name,
                p.brand,
                p.model_number,
                p.unit,
                soi.quantity,
                soi.quantity AS sold_quantity,
                soi.unit_price,
                COALESCE(
                    (
                        SELECT SUM(sri.quantity)
                        FROM sales_return_items sri
                        INNER JOIN sales_returns sr
                            ON sr.id = sri.sales_return_id
                        WHERE sr.sales_order_id = soi.sales_order_id
                        AND sri.product_id = soi.product_id
                    ),
                    0
                ) AS returned_quantity
             FROM sales_order_items soi
             INNER JOIN products p
                ON p.id = soi.product_id
             WHERE soi.sales_order_id = ?
             AND p.user_id = ?
             ORDER BY soi.id`,
            [salesOrderId, req.user.id]
        );

        const orderItems = items.map(item => ({
            ...item,
            remaining_quantity:
                Number(item.sold_quantity) -
                Number(item.returned_quantity)
        }));

        return res.status(200).json({
            salesOrder: salesOrders[0],
            items: orderItems
        });

    } catch (error) {
        console.error('Error fetching sales order:', error);

        return res.status(500).json({
            message: 'Failed to fetch sales order.'
        });
    }
};




export const getSalesOrderByNumber = async (req, res) => {
    const orderNumber = req.params.orderNumber?.trim();

    if (!orderNumber) {
        return res.status(400).json({
            message: 'Please provide a sales order number.'
        });
    }

    try {
        const [orders] = await pool.query(
            `SELECT id
             FROM sales_orders
             WHERE sales_order_number = ? AND user_id = ?`,
            [orderNumber, req.user.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                message: 'Sales order not found.'
            });
        }

        req.params.id = orders[0].id;

        return getSalesOrderById(req, res);

    } catch (error) {
        console.error('Error searching sales order:', error);

        return res.status(500).json({
            message: 'Failed to search sales order.'
        });
    }
};


export const getSalesHistory = async (req, res) => {
    try {
        const [orders] = await pool.query(`
            SELECT
                so.id,
                so.sales_order_number,
                so.customer_name,
                so.customer_phone,
                so.sale_date,
                so.total_amount,
                COUNT(soi.id) AS item_count
            FROM sales_orders so
            LEFT JOIN sales_order_items soi
                ON so.id = soi.sales_order_id
            WHERE so.user_id = ?
            GROUP BY so.id
            ORDER BY so.sale_date DESC
        `, [req.user.id]);

        res.status(200).json(orders);

    } catch (error) {
        console.error('Get sales history error:', error);

        res.status(500).json({
            message: 'Failed to fetch sales history.'
        });
    }
};
