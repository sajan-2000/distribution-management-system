import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { getProductsByIds } from './productService.js';
import { notifyOrderPlaced, notifyOrderStatusChange } from './notificationService.js';
import logger from '../utils/logger.js';

// Create a new order
export const createOrder = async (customerId, items) => {
  if (!items || items.length === 0) {
    throw new Error('Order must contain at least one item');
  }

  // Fetch all products
  const productIds = items.map((item) => item.productId);
  const products = await getProductsByIds(productIds);

  if (products.length !== productIds.length) {
    throw new Error('One or more products not found');
  }

  // Create a map for quick lookup
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  // Build order items and calculate total
  let totalAmount = 0;
  const orderItems = [];
  let hasInsufficientStock = false;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error(`Product ${item.productId} not found`);
    }

    const quantity = item.quantity;
    const price = product.price;
    const subtotal = price * quantity;
    totalAmount += subtotal;

    // Check stock availability
    if (product.stock < quantity) {
      hasInsufficientStock = true;
    }

    orderItems.push({
      product: product._id,
      quantity,
      price,
    });
  }

  // Determine initial status
  const status = hasInsufficientStock ? 'On Hold' : 'Pending';
  const paymentStatus = 'Unpaid';

  // Create order
  const order = await Order.create({
    customer: customerId,
    items: orderItems,
    totalAmount,
    status,
    paymentStatus,
  });

  logger.info(`Order created: ${order._id} by customer ${customerId}, status: ${status}`);

  // Notify about order placement
  await notifyOrderPlaced(order);

  return order;
};

// Get all orders (with filters for admin)
export const getAllOrders = async (filters = {}) => {
  const { customerId, status, paymentStatus, startDate, endDate } = filters;
  const query = {};

  if (customerId) {
    query.customer = customerId;
  }

  if (status) {
    query.status = status;
  }

  if (paymentStatus) {
    query.paymentStatus = paymentStatus;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const orders = await Order.find(query)
    .populate('customer', 'name email')
    .populate('items.product', 'name price')
    .sort({ createdAt: -1 });

  return orders;
};

// Get order by ID
export const getOrderById = async (orderId, customerId = null) => {
  const query = { _id: orderId };
  
  // If customerId is provided, ensure the order belongs to that customer
  if (customerId) {
    query.customer = customerId;
  }

  const order = await Order.findOne(query)
    .populate('customer', 'name email')
    .populate('items.product', 'name price stock');

  if (!order) {
    throw new Error('Order not found');
  }

  return order;
};

// Get orders for a specific customer
export const getCustomerOrders = async (customerId) => {
  const orders = await Order.find({ customer: customerId })
    .populate('items.product', 'name price')
    .sort({ createdAt: -1 });

  return orders;
};

// Update order status
export const updateOrderStatus = async (orderId, newStatus, adminId) => {
  const order = await Order.findById(orderId).populate('items.product');

  if (!order) {
    throw new Error('Order not found');
  }

  const previousStatus = order.status;
  const validStatuses = ['Pending', 'On Hold', 'Processing', 'Dispatched', 'Delivered', 'Rejected'];

  if (!validStatuses.includes(newStatus)) {
    throw new Error(`Invalid status: ${newStatus}`);
  }

  // If moving to Processing from Pending or On Hold, decrement stock
  if (newStatus === 'Processing' && (previousStatus === 'Pending' || previousStatus === 'On Hold')) {
    for (const item of order.items) {
      const product = item.product;
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product ${product.name}. Available: ${product.stock}, Required: ${item.quantity}`);
      }

      // Decrement stock
      product.stock -= item.quantity;
      await product.save();
    }

    logger.info(`Stock decremented for order ${orderId}`);
  }

  // Update order status
  order.status = newStatus;
  await order.save();

  logger.info(`Order status updated: ${orderId} from ${previousStatus} to ${newStatus} by admin ${adminId}`);

  // Notify about status change
  await notifyOrderStatusChange(order, previousStatus);

  return order;
};

// Update order payment status
export const updateOrderPaymentStatus = async (orderId, paymentData) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error('Order not found');
  }

  order.paymentStatus = 'Paid';
  if (paymentData.razorpayPaymentId) {
    order.razorpayPaymentId = paymentData.razorpayPaymentId;
  }
  if (paymentData.razorpaySignature) {
    order.razorpaySignature = paymentData.razorpaySignature;
  }

  await order.save();

  logger.info(`Order payment status updated: ${orderId} - Paid`);

  return order;
};

