import pool from '../config/db.js';

// Get Inventory
export const getInventory = async (req, res) => {
    try {
        const [inventory] = await pool.query(
            `SELECT
                p.id AS product_id,
                p.name AS product_name,
                p.brand,
                p.model_number,
                p.sku,
                p.category,
                p.unit,
                COALESCE(i.quantity_on_hand, 0) AS quantity_on_hand,
                COALESCE(i.updated_at, p.updated_at) AS last_updated
            FROM products p
            LEFT JOIN inventory i ON i.product_id = p.id
            WHERE p.user_id = ?
            ORDER BY p.name`,
            [req.user.id]
        );

        return res.status(200).json(inventory);

    } catch (error) {
        console.error('Error fetching inventory:', error);

        return res.status(500).json({
            message: 'Failed to fetch inventory.'
        });
    }
};


