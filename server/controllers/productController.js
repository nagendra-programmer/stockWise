
import pool from '../config/db.js';

// Add Product
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      category,
      model_number,
      unit,
      description
    } = req.body;

    // Validate required fields
    if (!name || !brand || !category || !model_number || !unit) {
      return res.status(400).json({
        message: 'Name, brand, category, model number and unit are required.'
      });
    }

    // Generate a unique SKU
    const sku = `SKU-${Date.now()}`;

    // Insert product into MySQL
    const [result] = await pool.query(
      `INSERT INTO products
      (user_id, sku, name, brand, category, model_number, unit, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        sku,
        name,
        brand,
        category,
        model_number,
        unit,
        description || null
      ]
    );

    res.status(201).json({
      message: 'Product added successfully!',
      productId: result.insertId,
      sku
    });

  } catch (error) {
    console.error('Error adding product:', error.message);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'A product with this brand and model number already exists.'
      });
    }

    res.status(500).json({
      message: 'Failed to add product.'
    });
  }
};


// Get Products
export const getProducts = async (req, res) => {
  try {
    const [products] = await pool.query(
      'SELECT * FROM products WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]
    );

    res.status(200).json(products);

  } catch (error) {
    console.error('Error fetching products:', error.message);

    res.status(500).json({
      message: 'Failed to fetch products.'
    });
  }
};


// Get Suppliers Offering a Product
export const getProductSuppliers = async (req, res) => {
  try {
    const { id } = req.params;
    const quantity = Number(req.query.quantity);

    // Validate product ID
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      return res.status(400).json({
        message: 'Invalid product ID.'
      });
    }

    // Validate requested quantity
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: 'Quantity must be a positive integer.'
      });
    }

    // Check whether the product exists and is active
    const [products] = await pool.query(
      `SELECT id, sku, name, brand, model_number, category, unit
       FROM products
       WHERE id = ? AND user_id = ? AND is_active = TRUE`,
      [id, req.user.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: 'Product not found or inactive.'
      });
    }

    // Get active suppliers offering this product
    const [suppliers] = await pool.query(
      `SELECT
         s.id AS supplier_id,
         s.name AS supplier_name,
         s.contact_person,
         s.phone,
         sp.supplier_price,
         sp.delivery_days,
         (sp.supplier_price * ?) AS estimated_total
       FROM supplier_products sp
       JOIN suppliers s ON sp.supplier_id = s.id
       WHERE sp.product_id = ?
         AND s.is_active = TRUE
         AND s.user_id = ?
       ORDER BY sp.supplier_price ASC`,
      [quantity, id, req.user.id]
    );

    res.status(200).json({
      product: products[0],
      quantity,
      suppliers
    });

  } catch (error) {
    console.error('Error comparing product suppliers:', error.message);

    res.status(500).json({
      message: 'Failed to fetch supplier comparison.'
    });
  }
};


// Update Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      brand,
      category,
      model_number,
      unit,
      description,
      selling_price,
      is_active
    } = req.body;

    // Check whether product details are provided
    const hasProductDetails =
      name !== undefined ||
      brand !== undefined ||
      category !== undefined ||
      model_number !== undefined ||
      unit !== undefined ||
      description !== undefined;

    // Validate required fields when updating product details
    if (
      hasProductDetails &&
      (!name || !brand || !category || !model_number || !unit)
    ) {
      return res.status(400).json({
        message: 'Name, brand, category, model number and unit are required.'
      });
    }

    // Validate selling price
    if (selling_price !== undefined) {
      if (
        selling_price !== null &&
        (
          typeof selling_price !== 'number' ||
          !Number.isFinite(selling_price) ||
          selling_price <= 0
        )
      ) {
        return res.status(400).json({
          message: 'Selling price must be a positive number or null.'
        });
      }
    }

    // Validate product status
    if (is_active !== undefined && typeof is_active !== 'boolean') {
      return res.status(400).json({
        message: 'is_active must be true or false.'
      });
    }

    // Ensure at least one update is requested
    if (
      !hasProductDetails &&
      selling_price === undefined &&
      is_active === undefined
    ) {
      return res.status(400).json({
        message: 'Provide product details, selling price or product status to update.'
      });
    }

    // Check whether the product exists
    const [products] = await pool.query(
      'SELECT id FROM products WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: 'Product not found.'
      });
    }

    // Update product details
    if (hasProductDetails) {
      await pool.query(
        `UPDATE products
         SET name = ?, brand = ?, category = ?,
             model_number = ?, unit = ?, description = ?
         WHERE id = ? AND user_id = ?`,
        [
          name,
          brand,
          category,
          model_number,
          unit,
          description || null,
          id,
          req.user.id
        ]
      );
    }

    // Update default selling price
    if (selling_price !== undefined) {
      await pool.query(
        'UPDATE products SET selling_price = ? WHERE id = ? AND user_id = ?',
        [selling_price, id, req.user.id]
      );
    }

    // Update product status
    if (is_active !== undefined) {
      await pool.query(
        'UPDATE products SET is_active = ? WHERE id = ? AND user_id = ?',
        [is_active, id, req.user.id]
      );
    }

    res.status(200).json({
      message: 'Product updated successfully!'
    });

  } catch (error) {
    console.error('Error updating product:', error.message);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'A product with this brand and model number already exists.'
      });
    }

    res.status(500).json({
      message: 'Failed to update product.'
    });
  }
};


// Get Product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await pool.query(
      'SELECT * FROM products WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: 'Product not found.'
      });
    }

    res.status(200).json(products[0]);

  } catch (error) {
    console.error('Error fetching product:', error.message);

    res.status(500).json({
      message: 'Failed to fetch product.'
    });
  }
};


// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Check whether the product exists
    const [products] = await pool.query(
      'SELECT id, is_active FROM products WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: 'Product not found.'
      });
    }

    // Check whether the product has purchase history
    const [purchaseItems] = await pool.query(
      'SELECT id FROM purchase_order_items WHERE product_id = ? LIMIT 1',
      [id]
    );

    if (purchaseItems.length > 0) {
      // Deactivate the product if purchase history exists
      await pool.query(
        'UPDATE products SET is_active = FALSE WHERE id = ? AND user_id = ?',
        [id, req.user.id]
      );

      return res.status(200).json({
        message: 'Product has purchase history. It has been deactivated instead of deleted.'
      });
    }

    // Permanently delete the product if no purchase history exists
    await pool.query(
      'DELETE FROM products WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    res.status(200).json({
      message: 'Product deleted successfully!'
    });

  } catch (error) {
    console.error('Error deleting product:', error.message);

    res.status(500).json({
      message: 'Failed to delete product.'
    });
  }
};
