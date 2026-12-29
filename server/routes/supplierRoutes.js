import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

import {
    addSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier,
    getSupplierProducts,
    addSupplierProduct,
    updateSupplierProduct,
    deleteSupplierProduct
} from '../controllers/supplierController.js';

const router = express.Router();
router.use(authMiddleware);

// Add Supplier
router.post('/', addSupplier);

// Get All Suppliers
router.get('/', getSuppliers);

// Get Supplier By ID
router.get('/:id', getSupplierById);

// Update Supplier
router.put('/:id', updateSupplier);

// Delete Supplier
router.delete('/:id', deleteSupplier);

// Get Products Offered By Supplier
router.get('/:id/products', getSupplierProducts);

// Add product offered by a supplier 
router.post('/:id/products', addSupplierProduct);

// Update product price or delivery time 
router.put('/:id/products/:productId', updateSupplierProduct);

// Delete supplier product 
router.delete('/:id/products/:productId', deleteSupplierProduct);

export default router;

