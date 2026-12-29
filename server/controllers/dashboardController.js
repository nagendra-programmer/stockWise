import pool from '../config/db.js';

// Get Dashboard Data for the authenticated account only.
export const getDashboardData = async (req, res) => {
    const userId = req.user.id;

    try {
        const [
            [productStats],
            [inventoryStats],
            [purchaseStats],
            [recentPurchases],
            [salesStats],
            [recentSales],
            [returnStats],
            [recentReturns]
        ] = await Promise.all([
            pool.query(`
                SELECT
                    COUNT(*) AS total_products,
                    SUM(is_active = TRUE) AS active_products,
                    SUM(is_active = FALSE) AS inactive_products
                FROM products
                WHERE user_id = ?
            `, [userId]),

            pool.query(`
                SELECT
                    COALESCE(SUM(i.quantity_on_hand), 0) AS total_stock,
                    SUM(
                        CASE
                            WHEN p.is_active = TRUE
                            AND COALESCE(i.quantity_on_hand, 0) = 0
                            THEN 1 ELSE 0
                        END
                    ) AS zero_stock_products
                FROM products p
                LEFT JOIN inventory i ON i.product_id = p.id
                WHERE p.user_id = ?
            `, [userId]),

            pool.query(`
                SELECT
                    COUNT(*) AS total_purchase_orders,
                    COALESCE(SUM(total_amount), 0) AS total_purchase_value,
                    SUM(status = 'Pending') AS pending_orders,
                    SUM(status = 'Ordered') AS ordered_orders,
                    SUM(status = 'Partially Received') AS partially_received_orders,
                    SUM(status = 'Received') AS received_orders,
                    SUM(status = 'Cancelled') AS cancelled_orders
                FROM purchase_orders
                WHERE user_id = ?
            `, [userId]),

            pool.query(`
                SELECT
                    po.id,
                    po.purchase_order_number,
                    s.name AS supplier_name,
                    po.order_date,
                    po.status,
                    po.total_amount
                FROM purchase_orders po
                JOIN suppliers s ON s.id = po.supplier_id
                WHERE po.user_id = ? AND s.user_id = ?
                ORDER BY po.created_at DESC
                LIMIT 5
            `, [userId, userId]),

            pool.query(`
                SELECT
                    COUNT(*) AS total_sales_orders,
                    COALESCE(SUM(total_amount), 0) AS gross_sales
                FROM sales_orders
                WHERE user_id = ?
            `, [userId]),

            pool.query(`
                SELECT
                    id,
                    sales_order_number,
                    customer_name,
                    sale_date,
                    total_amount
                FROM sales_orders
                WHERE user_id = ?
                ORDER BY sale_date DESC
                LIMIT 5
            `, [userId]),

            pool.query(`
                SELECT
                    COUNT(*) AS total_returns,
                    COALESCE(SUM(sr.total_refund_amount), 0) AS total_refunds
                FROM sales_returns sr
                JOIN sales_orders so ON so.id = sr.sales_order_id
                WHERE so.user_id = ?
            `, [userId]),

            pool.query(`
                SELECT
                    sr.id,
                    sr.return_number,
                    so.sales_order_number,
                    sr.return_date,
                    sr.total_refund_amount
                FROM sales_returns sr
                JOIN sales_orders so ON so.id = sr.sales_order_id
                WHERE so.user_id = ?
                ORDER BY sr.return_date DESC
                LIMIT 5
            `, [userId])
        ]);

        const grossSales = Number(salesStats[0].gross_sales);
        const totalRefunds = Number(returnStats[0].total_refunds);

        return res.status(200).json({
            products: productStats[0],
            inventory: inventoryStats[0],
            purchases: purchaseStats[0],
            sales: {
                ...salesStats[0],
                gross_sales: grossSales,
                total_refunds: totalRefunds,
                net_sales: Number((grossSales - totalRefunds).toFixed(2))
            },
            returns: returnStats[0],
            recent: {
                purchases: recentPurchases,
                sales: recentSales,
                returns: recentReturns
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        return res.status(500).json({
            message: 'Failed to fetch dashboard data.'
        });
    }
};
