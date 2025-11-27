import { successResponse, errorResponse } from '../utils/apiResponse.js';
import * as authService from '../services/authService.js';

/**
 * Register a new customer
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 'Name, email, and password are required', 400);
    }

    const result = await authService.registerCustomer({ name, email, password });

    return successResponse(res, result, 'Customer registered successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Email and password are required', 400);
    }

    const result = await authService.loginUser(email, password);

    return successResponse(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.user.id);
    return successResponse(res, user, 'Profile retrieved successfully');
  } catch (error) {
    next(error);
  }
};

