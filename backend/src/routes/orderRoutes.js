import express from 'express';
import * as orderController from '../controllers/orderController.js';
import { authenticate, requireAdmin, requireCustomer } from '../middlewares/authMiddleware.js';

const router = express.Router();

// All order routes require authentication
router.use(authenticate);

// Customer routes
router.post('/', requireCustomer, orderController.createOrder);
router.get('/my-orders', requireCustomer, orderController.getMyOrders);

// Shared routes (both admin and customer can access)
router.get('/', orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);

// Admin only routes
router.patch('/:id/status', requireAdmin, orderController.updateOrderStatus);

export default router;

