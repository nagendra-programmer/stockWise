import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

import {
    createSalesReturn,
    getReturnsHistory,
    getSalesReturnById
} from '../controllers/salesReturnController.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/history', getReturnsHistory);
router.post('/', createSalesReturn);
router.get('/:id', getSalesReturnById);

export default router;
