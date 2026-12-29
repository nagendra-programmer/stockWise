import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

import {
    createSalesOrder,
    getSalesOrderById,
    getSalesOrderByNumber,
    getSalesHistory
} from '../controllers/salesController.js';

const router = express.Router();
router.use(authMiddleware);

router.post('/', createSalesOrder);
router.get('/history', getSalesHistory);
router.get('/number/:orderNumber', getSalesOrderByNumber);
router.get('/:id', getSalesOrderById);

export default router;
