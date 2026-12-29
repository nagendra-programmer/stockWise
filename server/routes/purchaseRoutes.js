
import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

import {
    createPurchaseOrders,
    getPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrderStatus,
    receivePurchaseOrder,
    cancelPurchaseOrder
} from '../controllers/purchaseController.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/', getPurchaseOrders);
router.get('/:id', getPurchaseOrderById);
router.post('/', createPurchaseOrders);
router.put('/:id/status', updatePurchaseOrderStatus);
router.put('/:id/receive', receivePurchaseOrder);
router.put('/:id/cancel', cancelPurchaseOrder);

export default router;
