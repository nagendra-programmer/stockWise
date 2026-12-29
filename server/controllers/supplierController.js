import pool from '../config/db.js';

// Add Supplier
export const addSupplier = async (req, res) => {
    try {
        const { name, contact_person, email, phone, address } = req.body;

        // Validate required fields
        if (!name?.trim() || !email?.trim() || !phone?.trim()) {
            return res.status(400).json({
                message: 'Name, email and phone are required'
            });
        }

        // Check for duplicate email or phone
        const [existingSupplier] = await pool.query(
            `SELECT id FROM suppliers
             WHERE user_id = ? AND (email = ? OR phone = ?)`,
            [req.user.id, email.trim(), phone.trim()]
        );

        if (existingSupplier.length > 0) {
            return res.status(409).json({
                message: 'Supplier with this email or phone already exists'
            });
        }

        // Insert supplier
        const [result] = await pool.query(
            `INSERT INTO suppliers
            (user_id, name, contact_person, email, phone, address)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                name.trim(),
                contact_person,
                email.trim(),
                phone.trim(),
                address
            ]
        );

        res.status(201).json({
            message: 'Supplier added successfully!',
            supplierId: result.insertId
        });

    } catch (error) {
        console.error('Error adding supplier:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Supplier with this email or phone already exists'
            });
        }

        res.status(500).json({
            message: 'Failed to add supplier'
        });
    }
};

// Get All Suppliers
export const getSuppliers = async (req, res) => {
    try {
        const [suppliers] = await pool.query(
            'SELECT * FROM suppliers WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]
        );

        res.status(200).json(suppliers);

    } catch (error) {
        console.error('Error fetching suppliers:', error);

        res.status(500).json({
            message: 'Failed to fetch suppliers'
        });
    }
};


// Get Supplier By ID
export const getSupplierById = async (req, res) => {
    try {
        const { id } = req.params;

        const [suppliers] = await pool.query(
            'SELECT * FROM suppliers WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (suppliers.length === 0) {
            return res.status(404).json({
                message: 'Supplier not found'
            });
        }

        res.status(200).json(suppliers[0]);

    } catch (error) {
        console.error('Error fetching supplier:', error);

        res.status(500).json({
            message: 'Failed to fetch supplier'
        });
    }
};



// Update Supplier
export const updateSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            contact_person,
            email,
            phone,
            address,
            is_active
        } = req.body;

        // Check whether supplier details are provided
        const hasSupplierDetails =
            name !== undefined ||
            contact_person !== undefined ||
            email !== undefined ||
            phone !== undefined ||
            address !== undefined;

        // Validate supplier details
        if (hasSupplierDetails && !name?.trim()) {
            return res.status(400).json({
                message: 'Supplier name is required'
            });
        }

        // Validate supplier status
        if (is_active !== undefined && typeof is_active !== 'boolean') {
            return res.status(400).json({
                message: 'is_active must be true or false'
            });
        }

        // Ensure at least one update is requested
        if (!hasSupplierDetails && is_active === undefined) {
            return res.status(400).json({
                message: 'Provide supplier details or supplier status to update'
            });
        }

        // Check whether the supplier exists
        const [existingSupplier] = await pool.query(
            'SELECT id FROM suppliers WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (existingSupplier.length === 0) {
            return res.status(404).json({
                message: 'Supplier not found'
            });
        }

        // Update supplier details
        if (hasSupplierDetails) {
            await pool.query(
                `UPDATE suppliers
                 SET name = ?, contact_person = ?, email = ?,
                     phone = ?, address = ?
                 WHERE id = ? AND user_id = ?`,
                [
                    name.trim(),
                    contact_person ?? null,
                    email ?? null,
                    phone ?? null,
                    address ?? null,
                    id,
                    req.user.id
                ]
            );
        }

        // Update supplier status
        if (is_active !== undefined) {
            await pool.query(
                'UPDATE suppliers SET is_active = ? WHERE id = ? AND user_id = ?',
                [is_active, id, req.user.id]
            );
        }

        res.status(200).json({
            message: 'Supplier updated successfully!'
        });

    } catch (error) {
        console.error('Error updating supplier:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Supplier with this email or phone already exists'
            });
        }

        res.status(500).json({
            message: 'Failed to update supplier'
        });
    }
};

// Delete Supplier
export const deleteSupplier = async (req, res) => {
    try {
        const { id } = req.params;

        // Check whether the supplier exists
        const [suppliers] = await pool.query(
            'SELECT id FROM suppliers WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (suppliers.length === 0) {
            return res.status(404).json({
                message: 'Supplier not found'
            });
        }

        // Check whether the supplier has purchase history
        const [purchaseOrders] = await pool.query(
            `SELECT id FROM purchase_orders
             WHERE supplier_id = ? AND user_id = ?
             LIMIT 1`,
            [id, req.user.id]
        );

        if (purchaseOrders.length > 0) {

            // Deactivate supplier if purchase history exists
            await pool.query(
                'UPDATE suppliers SET is_active = FALSE WHERE id = ? AND user_id = ?',
                [id, req.user.id]
            );

            return res.status(200).json({
                message: 'Supplier has purchase history. It has been deactivated instead of deleted.'
            });
        }

        // Permanently delete supplier if no purchase history exists
        await pool.query(
            'DELETE FROM suppliers WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        res.status(200).json({
            message: 'Supplier deleted successfully!'
        });

    } catch (error) {
        console.error('Error deleting supplier:', error);

        res.status(500).json({
            message: 'Failed to delete supplier'
        });
    }
};


// Get Products Offered By Supplier
export const getSupplierProducts = async (req, res) => {
    try {
        const { id } = req.params;

        // Check whether supplier exists
        const [suppliers] = await pool.query(
            'SELECT id FROM suppliers WHERE id = ? AND user_id = ?',
            [id, req.user.id]
        );

        if (suppliers.length === 0) {
            return res.status(404).json({
                message: 'Supplier not found'
            });
        }

        // Fetch products offered by this supplier
        const [products] = await pool.query(
            `SELECT
                p.id,
                p.sku,
                p.name,
                p.brand,
                p.model_number,
                p.category,
                p.unit,
                p.is_active,
                sp.supplier_price,
                sp.delivery_days
             FROM supplier_products sp
             JOIN products p ON sp.product_id = p.id
             JOIN suppliers s ON s.id = sp.supplier_id
             WHERE sp.supplier_id = ? AND s.user_id = ? AND p.user_id = ?
             ORDER BY p.name ASC`,
            [id, req.user.id, req.user.id]
        );

        res.status(200).json(products);

    } catch (error) {
        console.error('Error fetching supplier products:', error);

        res.status(500).json({
            message: 'Failed to fetch supplier products'
        });
    }
};



// Add Product To Supplier
export const addSupplierProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { product_id, supplier_price, delivery_days } = req.body;

        // Validate required fields
        if (
            product_id === undefined ||
            supplier_price === undefined ||
            supplier_price === '' ||
            delivery_days === undefined ||
            delivery_days === ''
        ) {
            return res.status(400).json({
                message: 'Product, supplier price and delivery days are required'
            });
        }

        if (
            !Number.isInteger(Number(product_id)) ||
            Number(product_id) <= 0
        ) {
            return res.status(400).json({
                message: 'Invalid product ID'
            });
        }

        if (
            !Number.isFinite(Number(supplier_price)) ||
            Number(supplier_price) <= 0
        ) {
            return res.status(400).json({
                message: 'Supplier price must be greater than zero'
            });
        }

        if (
            !Number.isInteger(Number(delivery_days)) ||
            Number(delivery_days) < 0
        ) {
            return res.status(400).json({
                message: 'Delivery days must be a non-negative integer'
            });
        }

        // Check whether supplier exists and is active
        const [suppliers] = await pool.query(
            'SELECT id FROM suppliers WHERE id = ? AND user_id = ? AND is_active = TRUE',
            [id, req.user.id]
        );

        if (suppliers.length === 0) {
            return res.status(404).json({
                message: 'Active supplier not found'
            });
        }

        // Check whether product exists and is active
        const [products] = await pool.query(
            'SELECT id FROM products WHERE id = ? AND user_id = ? AND is_active = TRUE',
            [product_id, req.user.id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                message: 'Active product not found'
            });
        }

        // Check whether product is already offered by this supplier
        const [existingOffer] = await pool.query(
            `SELECT product_id FROM supplier_products
             WHERE supplier_id = ? AND product_id = ? AND EXISTS (SELECT 1 FROM suppliers s WHERE s.id = supplier_id AND s.user_id = ?)`,
            [id, product_id, req.user.id]
        );

        if (existingOffer.length > 0) {
            return res.status(409).json({
                message: 'This product is already associated with this supplier. Update its offer instead.'
            });
        }

        // Insert supplier-product association
        await pool.query(
            `INSERT INTO supplier_products
             (supplier_id, product_id, supplier_price, delivery_days)
             VALUES (?, ?, ?, ?)`,
            [id, product_id, supplier_price, delivery_days]
        );

        res.status(201).json({
            message: 'Product added to supplier successfully!'
        });

    } catch (error) {
        console.error('Error adding supplier product:', error);

        res.status(500).json({
            message: 'Failed to add product to supplier'
        });
    }
};



// Update Supplier Product
export const updateSupplierProduct = async (req, res) => {
    try {
        const { id, productId } = req.params;
        const { supplier_price, delivery_days } = req.body;

        // Validate required fields
        if (
            supplier_price === undefined ||
            supplier_price === '' ||
            delivery_days === undefined ||
            delivery_days === ''
        ) {
            return res.status(400).json({
                message: 'Supplier price and delivery days are required'
            });
        }

        // Validate supplier price
        if (
            !Number.isFinite(Number(supplier_price)) ||
            Number(supplier_price) <= 0
        ) {
            return res.status(400).json({
                message: 'Supplier price must be greater than zero'
            });
        }

        // Validate delivery days
        if (
            !Number.isInteger(Number(delivery_days)) ||
            Number(delivery_days) < 0
        ) {
            return res.status(400).json({
                message: 'Delivery days must be a non-negative integer'
            });
        }

        // Check whether the offer exists
        const [offers] = await pool.query(
            `SELECT supplier_id, product_id
             FROM supplier_products
             WHERE supplier_id = ? AND product_id = ? AND EXISTS (SELECT 1 FROM suppliers s WHERE s.id = supplier_id AND s.user_id = ?)`,
            [id, productId, req.user.id]
        );

        if (offers.length === 0) {
            return res.status(404).json({
                message: 'Product offer not found for this supplier'
            });
        }

        // Update the current offer
        await pool.query(
            `UPDATE supplier_products
             SET supplier_price = ?, delivery_days = ?
             WHERE supplier_id = ? AND product_id = ? AND EXISTS (SELECT 1 FROM suppliers s WHERE s.id = supplier_id AND s.user_id = ?)`,
            [supplier_price, delivery_days, id, productId, req.user.id]
        );

        res.status(200).json({
            message: 'Supplier product offer updated successfully!'
        });

    } catch (error) {
        console.error('Error updating supplier product:', error);

        res.status(500).json({
            message: 'Failed to update supplier product offer'
        });
    }
};




// Remove Product From Supplier
export const deleteSupplierProduct = async (req, res) => {
    try {
        const { id, productId } = req.params;

        // Check whether the offer exists
        const [offers] = await pool.query(
            `SELECT supplier_id, product_id
             FROM supplier_products
             WHERE supplier_id = ? AND product_id = ? AND EXISTS (SELECT 1 FROM suppliers s WHERE s.id = supplier_id AND s.user_id = ?)`,
            [id, productId, req.user.id]
        );

        if (offers.length === 0) {
            return res.status(404).json({
                message: 'Product offer not found for this supplier'
            });
        }

        // Remove the supplier-product association
        await pool.query(
            `DELETE FROM supplier_products
             WHERE supplier_id = ? AND product_id = ? AND EXISTS (SELECT 1 FROM suppliers s WHERE s.id = supplier_id AND s.user_id = ?)`,
            [id, productId, req.user.id]
        );

        res.status(200).json({
            message: 'Product removed from supplier successfully!'
        });

    } catch (error) {
        console.error('Error removing supplier product:', error);

        res.status(500).json({
            message: 'Failed to remove product from supplier'
        });
    }
};
