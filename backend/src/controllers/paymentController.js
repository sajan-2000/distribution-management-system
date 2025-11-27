import { successResponse, errorResponse } from '../utils/apiResponse.js';
import * as paymentService from '../services/paymentService.js';

/**
 * Create Razorpay order
 */
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return errorResponse(res, 'Order ID is required', 400);
    }

    const result = await paymentService.createRazorpayOrder(orderId);
    return successResponse(res, result, 'Payment order created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Verify Razorpay payment
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return errorResponse(res, 'All payment fields are required', 400);
    }

    const result = await paymentService.verifyRazorpayPayment(
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    return successResponse(res, result, 'Payment verified successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Handle Razorpay webhook (stub)
 */
export const handleWebhook = async (req, res, next) => {
  try {
    const webhookSignature = req.headers['x-razorpay-signature'];
    const result = await paymentService.handleRazorpayWebhook(req.body, webhookSignature);
    return successResponse(res, result, 'Webhook processed successfully');
  } catch (error) {
    next(error);
  }
};

