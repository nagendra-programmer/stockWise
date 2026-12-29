
import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

import {
  addProduct,
  getProducts,
  getProductSuppliers,
  getProductById,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';

const router = express.Router();
router.use(authMiddleware);

router.post('/', addProduct);
router.get('/', getProducts);

// Compare suppliers offering a particular product
router.get('/:id/suppliers', getProductSuppliers);

router.put('/:id', updateProduct);
router.get('/:id', getProductById);
router.delete('/:id', deleteProduct);

export default router;
