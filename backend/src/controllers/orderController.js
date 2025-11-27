import { successResponse, errorResponse } from '../utils/apiResponse.js';
import * as orderService from '../services/orderService.js';

/**
 * Create a new order
 */
export const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return errorResponse(res, 'Order must contain at least one item', 400);
    }

    const order = await orderService.createOrder(req.user.id, items);
    return successResponse(res, order, 'Order created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all orders (admin) or customer orders
 */
export const getAllOrders = async (req, res, next) => {
  try {
    const filters = {
      customerId: req.user.role === 'customer' ? req.user.id : req.query.customerId,
      status: req.query.status,
      paymentStatus: req.query.paymentStatus,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };

    const orders = await orderService.getAllOrders(filters);
    return successResponse(res, orders, 'Orders retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get order by ID
 */
export const getOrderById = async (req, res, next) => {
  try {
    const customerId = req.user.role === 'customer' ? req.user.id : null;
    const order = await orderService.getOrderById(req.params.id, customerId);
    return successResponse(res, order, 'Order retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get customer's own orders
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getCustomerOrders(req.user.id);
    return successResponse(res, orders, 'Orders retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update order status (admin only)
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      return errorResponse(res, 'Status is required', 400);
    }

    const order = await orderService.updateOrderStatus(req.params.id, status, req.user.id);
    return successResponse(res, order, 'Order status updated successfully');
  } catch (error) {
    next(error);
  }
};

