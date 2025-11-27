import express from 'express';
import * as paymentController from '../controllers/paymentController.js';
import { authenticate, requireCustomer } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Customer routes 
router.post('/create-order', authenticate, requireCustomer, paymentController.createRazorpayOrder);
router.post('/verify', authenticate, requireCustomer, paymentController.verifyPayment);

// Webhook route
router.post('/webhook', paymentController.handleWebhook);

export default router;

