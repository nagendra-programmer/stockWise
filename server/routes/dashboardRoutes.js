import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';

import {
    getDashboardData
} from '../controllers/dashboardController.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/', getDashboardData);

export default router;
