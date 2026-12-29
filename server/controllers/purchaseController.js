
import pool from '../config/db.js';

// Create Purchase Orders
export const createPurchaseOrders = async (req, res) => {
    const { order_date, orders } = req.body;

    if (
        !order_date ||
        !Array.isArray(orders) ||
        orders.length === 0
    ) {
        return res.status(400).json({
            message: 'Please provide order date and supplier orders.'
        });
    }

    const supplierIds = [];

    for (const order of orders) {
        if (
            !Number.isInteger(Number(order.supplier_id)) ||
            Number(order.supplier_id) <= 0 ||
            !Array.isArray(order.items) ||
            order.items.length === 0
        ) {
            return res.status(400).json({
                message: 'Please provide valid supplier order details.'
            });
        }

        supplierIds.push(Number(order.supplier_id));

        for (const item of order.items) {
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
        }

        const productIds = order.items.map(
            item => Number(item.product_id)
        );

        if (new Set(productIds).size !== productIds.length) {
            return res.status(400).json({
                message: 'Duplicate products are not allowed in a supplier order.'
            });
        }
    }

    if (new Set(supplierIds).size !== supplierIds.length) {
        return res.status(400).json({
            message: 'Each supplier should appear only once.'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        const createdOrders = [];

        for (let index = 0; index < orders.length; index += 1) {
            const order = orders[index];
            const supplierId = Number(order.supplier_id);

            const [suppliers] = await connection.query(
                `SELECT id
                 FROM suppliers
                 WHERE id = ? AND user_id = ? AND is_active = TRUE`,
                [supplierId, req.user.id]
            );

            if (suppliers.length === 0) {
                const error = new Error('Active supplier not found.');
                error.statusCode = 404;
                throw error;
            }

            const productIds = order.items.map(
                item => Number(item.product_id)
            );

            const [supplierProducts] = await connection.query(
                `SELECT sp.product_id
                 FROM supplier_products sp
                 JOIN products p ON p.id = sp.product_id
                 WHERE sp.supplier_id = ?
                 AND sp.product_id IN (?)
                 AND p.is_active = TRUE
                 AND p.user_id = ?`,
                [supplierId, productIds, req.user.id]
            );

            if (supplierProducts.length !== productIds.length) {
                const error = new Error(
                    'One or more products are inactive or not provided by this supplier.'
                );
                error.statusCode = 400;
                throw error;
            }

            const totalAmount = Number(
                order.items.reduce(
                    (total, item) =>
                        total +
                        Number(item.quantity) * Number(item.unit_price),
                    0
                ).toFixed(2)
            );

            const purchaseOrderNumber =
                `PO-${Date.now()}-${index + 1}`;

            const [purchaseResult] = await connection.query(
                `INSERT INTO purchase_orders
                (
                    user_id,
                    purchase_order_number,
                    supplier_id,
                    order_date,
                    expected_delivery_date,
                    total_amount
                )
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    req.user.id,
                    purchaseOrderNumber,
                    supplierId,
                    order_date,
                    order.expected_delivery_date || null,
                    totalAmount
                ]
            );

            const purchaseOrderId = purchaseResult.insertId;

            for (const item of order.items) {
                await connection.query(
                    `INSERT INTO purchase_order_items
                    (
                        purchase_order_id,
                        product_id,
                        quantity,
                        unit_price
                    )
                    VALUES (?, ?, ?, ?)`,
                    [
                        purchaseOrderId,
                        Number(item.product_id),
                        Number(item.quantity),
                        Number(item.unit_price)
                    ]
                );
            }

            createdOrders.push({
                purchaseOrderId,
                purchaseOrderNumber,
                supplierId,
                totalAmount
            });
        }

        await connection.commit();
        transactionStarted = false;

        return res.status(201).json({
            message: 'Purchase orders created successfully.',
            orders: createdOrders
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('Error creating purchase orders:', error);

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Failed to create purchase orders.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// Get All Purchase Orders
export const getPurchaseOrders = async (req, res) => {
    try {
        const [purchaseOrders] = await pool.query(
            `SELECT
                po.id,
                po.purchase_order_number,
                po.supplier_id,
                s.name AS supplier_name,
                po.order_date,
                po.expected_delivery_date,
                po.status,
                po.total_amount,
                (
                    SELECT COUNT(*)
                    FROM purchase_order_items poi
                    WHERE poi.purchase_order_id = po.id
                ) AS total_items
            FROM purchase_orders po
            JOIN suppliers s ON s.id = po.supplier_id AND s.user_id = po.user_id
            WHERE po.user_id = ?
            ORDER BY po.created_at DESC`
        , [req.user.id]);

        res.status(200).json(purchaseOrders);

    } catch (error) {
        console.error('Error fetching purchase orders:', error);

        res.status(500).json({
            message: 'Failed to fetch purchase orders.'
        });
    }
};


// Get Purchase Order Details
export const getPurchaseOrderById = async (req, res) => {
    const purchaseOrderId = Number(req.params.id);

    if (!Number.isInteger(purchaseOrderId) || purchaseOrderId <= 0) {
        return res.status(400).json({
            message: 'Invalid purchase order ID.'
        });
    }

    try {
        const [purchaseOrders] = await pool.query(
            `SELECT
                po.id,
                po.purchase_order_number,
                po.order_date,
                po.expected_delivery_date,
                po.status,
                po.total_amount,
                s.id AS supplier_id,
                s.name AS supplier_name,
                s.contact_person,
                s.phone,
                s.email
            FROM purchase_orders po
            JOIN suppliers s ON s.id = po.supplier_id AND s.user_id = po.user_id
            WHERE po.id = ? AND po.user_id = ?`,
            [purchaseOrderId, req.user.id]
        );

        if (purchaseOrders.length === 0) {
            return res.status(404).json({
                message: 'Purchase order not found.'
            });
        }

        const [items] = await pool.query(
            `SELECT
                poi.id,
                poi.product_id,
                p.name AS product_name,
                p.brand,
                p.model_number,
                p.sku,
                p.unit,
                poi.quantity,
                poi.received_quantity,
                poi.unit_price,
                (poi.quantity * poi.unit_price) AS total_price
            FROM purchase_order_items poi
            JOIN products p ON p.id = poi.product_id
            WHERE poi.purchase_order_id = ?
            AND p.user_id = ?
            ORDER BY poi.id`,
            [purchaseOrderId, req.user.id]
        );

        return res.status(200).json({
            ...purchaseOrders[0],
            items
        });

    } catch (error) {
        console.error('Error fetching purchase order details:', error);

        return res.status(500).json({
            message: 'Failed to fetch purchase order details.'
        });
    }
};


// Update Purchase Order Status
export const updatePurchaseOrderStatus = async (req, res) => {
    const purchaseOrderId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(purchaseOrderId) || purchaseOrderId <= 0) {
        return res.status(400).json({
            message: 'Invalid purchase order ID.'
        });
    }

    if (status !== 'Ordered') {
        return res.status(400).json({
            message: 'Invalid purchase order status.'
        });
    }

    try {
        const [purchaseOrders] = await pool.query(
            `SELECT id, status
             FROM purchase_orders
             WHERE id = ? AND user_id = ?`,
            [purchaseOrderId, req.user.id]
        );

        if (purchaseOrders.length === 0) {
            return res.status(404).json({
                message: 'Purchase order not found.'
            });
        }

        if (purchaseOrders[0].status !== 'Pending') {
            return res.status(400).json({
                message: 'Only pending purchase orders can be marked as ordered.'
            });
        }

        await pool.query(
            `UPDATE purchase_orders
             SET status = 'Ordered'
             WHERE id = ? AND user_id = ?`,
            [purchaseOrderId, req.user.id]
        );

        return res.status(200).json({
            message: 'Purchase order marked as ordered successfully.'
        });

    } catch (error) {
        console.error('Error updating purchase order status:', error);

        return res.status(500).json({
            message: 'Failed to update purchase order status.'
        });
    }
};


// Receive Products for a Purchase Order
export const receivePurchaseOrder = async (req, res) => {
    const purchaseOrderId = Number(req.params.id);
    const { items } = req.body;

    if (!Number.isInteger(purchaseOrderId) || purchaseOrderId <= 0) {
        return res.status(400).json({
            message: 'Invalid purchase order ID.'
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: 'Please provide received product quantities.'
        });
    }

    const itemIds = [];

    for (const item of items) {
        if (
            !Number.isInteger(Number(item.purchase_order_item_id)) ||
            Number(item.purchase_order_item_id) <= 0 ||
            !Number.isInteger(Number(item.received_quantity)) ||
            Number(item.received_quantity) <= 0
        ) {
            return res.status(400).json({
                message: 'Please provide valid received product details.'
            });
        }

        itemIds.push(Number(item.purchase_order_item_id));
    }

    if (new Set(itemIds).size !== itemIds.length) {
        return res.status(400).json({
            message: 'Duplicate purchase order items are not allowed.'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        // Lock the purchase order while receiving products.
        const [purchaseOrders] = await connection.query(
            `SELECT id, status
             FROM purchase_orders
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [purchaseOrderId, req.user.id]
        );

        if (purchaseOrders.length === 0) {
            const error = new Error('Purchase order not found.');
            error.statusCode = 404;
            throw error;
        }

        const currentStatus = purchaseOrders[0].status;

        if (
            currentStatus !== 'Ordered' &&
            currentStatus !== 'Partially Received'
        ) {
            const error = new Error(
                'Only ordered or partially received purchase orders can receive products.'
            );
            error.statusCode = 400;
            throw error;
        }

        // Fetch and lock the selected purchase order items.
        const [orderItems] = await connection.query(
            `SELECT id, product_id, quantity, received_quantity
             FROM purchase_order_items
             WHERE purchase_order_id = ?
             AND id IN (?)
             FOR UPDATE`,
            [purchaseOrderId, itemIds]
        );

        if (orderItems.length !== itemIds.length) {
            const error = new Error(
                'One or more purchase order items were not found.'
            );
            error.statusCode = 400;
            throw error;
        }

        // Validate quantities before making any updates.
        for (const item of items) {
            const orderItem = orderItems.find(
                existingItem =>
                    existingItem.id === Number(item.purchase_order_item_id)
            );

            const remainingQuantity =
                orderItem.quantity - orderItem.received_quantity;

            if (Number(item.received_quantity) > remainingQuantity) {
                const error = new Error(
                    `Received quantity cannot exceed the remaining quantity for purchase order item ${orderItem.id}.`
                );
                error.statusCode = 400;
                throw error;
            }
        }

        // Update received quantities and inventory.
        for (const item of items) {
            const orderItem = orderItems.find(
                existingItem =>
                    existingItem.id === Number(item.purchase_order_item_id)
            );

            const newlyReceived = Number(item.received_quantity);

            await connection.query(
                `UPDATE purchase_order_items
                 SET received_quantity = received_quantity + ?
                 WHERE id = ?`,
                [newlyReceived, orderItem.id]
            );

            // Add newly received quantity to inventory.
            await connection.query(
                `INSERT INTO inventory
                (product_id, quantity_on_hand)
                VALUES (?, ?)
                ON DUPLICATE KEY UPDATE
                quantity_on_hand = quantity_on_hand + ?`,
                [
                    orderItem.product_id,
                    newlyReceived,
                    newlyReceived
                ]
            );
        }

        // Check whether all products have been fully received.
        const [updatedItems] = await connection.query(
            `SELECT quantity, received_quantity
             FROM purchase_order_items
             WHERE purchase_order_id = ?`,
            [purchaseOrderId]
        );

        const allReceived = updatedItems.every(
            item => item.received_quantity === item.quantity
        );

        const newStatus = allReceived
            ? 'Received'
            : 'Partially Received';

        await connection.query(
            `UPDATE purchase_orders
             SET status = ?
             WHERE id = ? AND user_id = ?`,
            [newStatus, purchaseOrderId, req.user.id]
        );

        await connection.commit();
        transactionStarted = false;

        return res.status(200).json({
            message: 'Products received and inventory updated successfully.',
            status: newStatus
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('Error receiving purchase order:', error);

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Failed to receive purchase order.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};



 // Cancel Purchase Order
export const cancelPurchaseOrder = async (req, res) => {
    const purchaseOrderId = Number(req.params.id);

    if (!Number.isInteger(purchaseOrderId) || purchaseOrderId <= 0) {
        return res.status(400).json({
            message: 'Invalid purchase order ID.'
        });
    }

    let connection;
    let transactionStarted = false;

    try {
        connection = await pool.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        // Lock the purchase order before cancellation.
        const [purchaseOrders] = await connection.query(
            `SELECT id, status
             FROM purchase_orders
             WHERE id = ? AND user_id = ?
             FOR UPDATE`,
            [purchaseOrderId, req.user.id]
        );

        if (purchaseOrders.length === 0) {
            const error = new Error('Purchase order not found.');
            error.statusCode = 404;
            throw error;
        }

        const currentStatus = purchaseOrders[0].status;

        if (
            currentStatus !== 'Pending' &&
            currentStatus !== 'Ordered' &&
            currentStatus !== 'Partially Received'
        ) {
            const error = new Error(
                'This purchase order cannot be cancelled.'
            );
            error.statusCode = 400;
            throw error;
        }

        // Change the order status without modifying received quantities.
        await connection.query(
            `UPDATE purchase_orders
             SET status = 'Cancelled'
             WHERE id = ? AND user_id = ?`,
            [purchaseOrderId, req.user.id]
        );

        await connection.commit();
        transactionStarted = false;

        return res.status(200).json({
            message: 'Purchase order cancelled successfully.',
            status: 'Cancelled'
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('Error cancelling purchase order:', error);

        return res.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : 'Failed to cancel purchase order.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};
