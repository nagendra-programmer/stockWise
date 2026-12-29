
import pool from '../config/db.js';

// Create Sales Return
export const createSalesReturn = async (req, res) => {
    const { sales_order_id, items } = req.body;

    if (
        !Number.isInteger(Number(sales_order_id)) ||
        Number(sales_order_id) <= 0
    ) {
        return res.status(400).json({
            message: 'Please provide a valid sales order ID.'
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: 'Please select products to return.'
        });
    }

    const productIds = [];

    for (const item of items) {
        if (
            !Number.isInteger(Number(item.product_id)) ||
            Number(item.product_id) <= 0 ||
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) <= 0
        ) {
            return res.status(400).json({
                message: 'Please provide valid return product details.'
            });
        }

        productIds.push(Number(item.product_id));
    }

    if (new Set(productIds).size !== productIds.length) {
        return res.status(400).json({
            message: 'Duplicate products are not allowed in a return.'
        });
    }

    const orderId = Number(sales_order_id);

    let connection;
    let transactionStarted = false;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        // Lock the original sales order.
        // This prevents simultaneous returns from exceeding sold quantities.
        const [salesOrders] = await connection.query(
            `SELECT id, sales_order_number
             FROM sales_orders
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [orderId, req.user.id]
        );

        if (salesOrders.length === 0) {
            const error = new Error('Sales order not found.');
            error.statusCode = 404;
            throw error;
        }

        // Fetch original sold items.
        const [soldItems] = await connection.query(
            `SELECT product_id, quantity, unit_price
             FROM sales_order_items
             WHERE sales_order_id = ?
             ORDER BY product_id`,
            [orderId]
        );

        // Fetch quantities already returned.
        const [previousReturns] = await connection.query(
            `SELECT
                sri.product_id,
                SUM(sri.quantity) AS returned_quantity
             FROM sales_return_items sri
             INNER JOIN sales_returns sr
                ON sr.id = sri.sales_return_id
             WHERE sr.sales_order_id = ?
             GROUP BY sri.product_id`,
            [orderId]
        );

        // Lock inventory records for the selected products.
        const [inventoryItems] = await connection.query(
            `SELECT product_id, quantity_on_hand
             FROM inventory
             WHERE product_id IN (?)
             ORDER BY product_id
             FOR UPDATE`,
            [productIds]
        );

        let totalRefundAmount = 0;

        const validatedItems = [];

        // Validate return quantities and calculate refund.
        for (const item of items) {
            const productId = Number(item.product_id);
            const returnQuantity = Number(item.quantity);

            const soldItem = soldItems.find(
                existingItem =>
                    existingItem.product_id === productId
            );

            if (!soldItem) {
                const error = new Error(
                    `Product ID ${productId} does not belong to this sales order.`
                );
                error.statusCode = 400;
                throw error;
            }

            const previousReturn = previousReturns.find(
                existingItem =>
                    existingItem.product_id === productId
            );

            const alreadyReturned = previousReturn
                ? Number(previousReturn.returned_quantity)
                : 0;

            const remainingQuantity =
                Number(soldItem.quantity) - alreadyReturned;

            if (returnQuantity > remainingQuantity) {
                const error = new Error(
                    `Cannot return ${returnQuantity} units of product ID ${productId}. Remaining eligible quantity: ${remainingQuantity}.`
                );
                error.statusCode = 400;
                throw error;
            }

            const inventoryItem = inventoryItems.find(
                existingItem =>
                    existingItem.product_id === productId
            );

            if (!inventoryItem) {
                const error = new Error(
                    `Inventory record not found for product ID ${productId}.`
                );
                error.statusCode = 400;
                throw error;
            }

            const unitPrice = Number(soldItem.unit_price);

            totalRefundAmount += returnQuantity * unitPrice;

            validatedItems.push({
                product_id: productId,
                quantity: returnQuantity,
                unit_price: unitPrice
            });
        }

        totalRefundAmount = Number(totalRefundAmount.toFixed(2));

        const returnNumber =
            `SR-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

        // Create return record.
        const [returnResult] = await connection.query(
            `INSERT INTO sales_returns
            (
                return_number,
                sales_order_id,
                total_refund_amount
            )
            VALUES (?, ?, ?)`,
            [
                returnNumber,
                orderId,
                totalRefundAmount
            ]
        );

        const salesReturnId = returnResult.insertId;

        // Save return items and restore inventory.
        for (const item of validatedItems) {
            await connection.query(
                `INSERT INTO sales_return_items
                (
                    sales_return_id,
                    product_id,
                    quantity,
                    unit_price
                )
                VALUES (?, ?, ?, ?)`,
                [
                    salesReturnId,
                    item.product_id,
                    item.quantity,
                    item.unit_price
                ]
            );

            await connection.query(
                `UPDATE inventory
                 SET quantity_on_hand = quantity_on_hand + ?
                 WHERE product_id = ?`,
                [
                    item.quantity,
                    item.product_id
                ]
            );
        }

        await connection.commit();
        transactionStarted = false;

        return res.status(201).json({
            message: 'Sales return created and inventory updated successfully.',
            salesReturn: {
                id: salesReturnId,
                return_number: returnNumber,
                sales_order_id: orderId,
                total_refund_amount: totalRefundAmount,
                items: validatedItems
            }
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('Error creating sales return:', error);

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Failed to create sales return.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// Get Returns History
export const getReturnsHistory = async (req, res) => {
    try {
        const [returns] = await pool.query(`
            SELECT
                sr.id,
                sr.return_number,
                so.sales_order_number,
                sr.return_date,
                sr.total_refund_amount,
                COUNT(sri.id) AS item_count
            FROM sales_returns sr
            INNER JOIN sales_orders so
                ON sr.sales_order_id = so.id
            LEFT JOIN sales_return_items sri
                ON sr.id = sri.sales_return_id
            WHERE so.user_id = ?
            GROUP BY sr.id
            ORDER BY sr.return_date DESC
        `, [req.user.id]);

        return res.status(200).json(returns);

    } catch (error) {
        console.error('Get returns history error:', error);

        return res.status(500).json({
            message: 'Failed to fetch returns history.'
        });
    }
};



// Get Sales Return by ID
export const getSalesReturnById = async (req, res) => {
    const salesReturnId = Number(req.params.id);

    if (!Number.isInteger(salesReturnId) || salesReturnId <= 0) {
        return res.status(400).json({
            message: 'Invalid sales return ID.'
        });
    }

    try {
        const [returns] = await pool.query(
            `SELECT
                sr.id,
                sr.return_number,
                sr.sales_order_id,
                so.sales_order_number,
                sr.return_date,
                sr.total_refund_amount
             FROM sales_returns sr
             INNER JOIN sales_orders so
                ON sr.sales_order_id = so.id
             WHERE sr.id = ? AND so.user_id = ?`,
            [salesReturnId, req.user.id]
        );

        if (returns.length === 0) {
            return res.status(404).json({
                message: 'Sales return not found.'
            });
        }

        const [items] = await pool.query(
            `SELECT
                sri.product_id,
                p.name,
                p.brand,
                p.model_number,
                p.unit,
                sri.quantity,
                sri.unit_price
             FROM sales_return_items sri
             INNER JOIN products p
                ON p.id = sri.product_id
             WHERE sri.sales_return_id = ? AND p.user_id = ?
             ORDER BY sri.id`,
            [salesReturnId, req.user.id]
        );

        const returnItems = items.map(item => ({
            ...item,
            subtotal: Number(
                (Number(item.quantity) * Number(item.unit_price)).toFixed(2)
            )
        }));

        return res.status(200).json({
            salesReturn: returns[0],
            items: returnItems
        });

    } catch (error) {
        console.error('Error fetching sales return:', error);

        return res.status(500).json({
            message: 'Failed to fetch sales return.'
        });
    }
};
