import crypto from 'crypto';
import razorpayClient from '../utils/razorpayClient.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { updateOrderPaymentStatus } from './orderService.js';
import { notifyPaymentSuccess } from './notificationService.js';
import config from '../config/env.js';
import logger from '../utils/logger.js';

// Create Razorpay order
export const createRazorpayOrder = async (orderId) => {
  // Fetch the internal order
  const order = await Order.findById(orderId).populate('customer', 'name email');

  if (!order) {
    throw new Error('Order not found');
  }

  if (order.paymentStatus === 'Paid') {
    throw new Error('Order is already paid');
  }

  // Create Razorpay order
  const options = {
    amount: Math.round(order.totalAmount * 100),
    currency: 'INR',
    receipt: order._id.toString(),
    notes: {
      orderId: order._id.toString(),
      customerId: order.customer._id.toString(),
    },
  };

  try {
    const razorpayOrder = await razorpayClient.orders.create(options);

    // Save Razorpay order ID to our order
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    logger.info(`Razorpay order created: ${razorpayOrder.id} for order ${orderId}`);

    return {
      razorpayOrderId: razorpayOrder.id,
      amount: order.totalAmount,
      currency: 'INR',
      keyId: config.razorpay.keyId,
      order: {
        id: order._id,
        totalAmount: order.totalAmount,
      },
    };
  } catch (error) {
    logger.error(`Failed to create Razorpay order: ${error.message}`);
    throw new Error(`Failed to create payment order: ${error.message}`);
  }
};

// Verify Razorpay payment signature
export const verifyRazorpayPayment = async (orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature) => {
  // Fetch the internal order
  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error('Order not found');
  }

  if (order.razorpayOrderId !== razorpayOrderId) {
    throw new Error('Razorpay order ID mismatch');
  }

  // Compute expected signature
  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', config.razorpay.keySecret)
    .update(payload)
    .digest('hex');

  // Verify signature
  if (expectedSignature !== razorpaySignature) {
    logger.error(`Payment signature verification failed for order ${orderId}`);
    throw new Error('Invalid payment signature');
  }

  // Update order payment status
  await updateOrderPaymentStatus(orderId, {
    razorpayPaymentId,
    razorpaySignature,
  });

  // Create payment record (optional)
  try {
    await Payment.create({
      order: orderId,
      transactionId: razorpayPaymentId,
      amount: order.totalAmount,
      status: 'success',
      provider: 'razorpay',
    });
  } catch (error) {
    // Payment record creation is optional, log but don't fail
    logger.warn(`Failed to create payment record: ${error.message}`);
  }

  // Notify about payment success
  await notifyPaymentSuccess(order);

  logger.info(`Payment verified successfully for order ${orderId}`);

  return {
    success: true,
    order: await Order.findById(orderId).populate('customer', 'name email'),
  };
};

// Handle Razorpay webhook (stub for future implementation)
export const handleRazorpayWebhook = async (webhookData, webhookSignature) => {
  // Verify webhook signature
  if (config.razorpay.webhookSecret) {
    const expectedSignature = crypto
      .createHmac('sha256', config.razorpay.webhookSecret)
      .update(JSON.stringify(webhookData))
      .digest('hex');

    if (expectedSignature !== webhookSignature) {
      throw new Error('Invalid webhook signature');
    }
  }

  // Process webhook events
  logger.info(`Razorpay webhook received: ${webhookData.event}`);

  // TODO: Handle different webhook events
  // - payment.captured
  // - payment.failed
  // - order.paid
  // etc.

  return { success: true };
};

