import { successResponse, errorResponse } from '../utils/apiResponse.js';
import * as productService from '../services/productService.js';

/**
 * Get all products
 */
export const getAllProducts = async (req, res, next) => {
  try {
    const filters = {
      isActive: req.query.isActive,
      search: req.query.search,
    };

    const products = await productService.getAllProducts(filters);
    return successResponse(res, products, 'Products retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get product by ID
 */
export const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    return successResponse(res, product, 'Product retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new product
 */
export const createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.body);
    return successResponse(res, product, 'Product created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update product
 */
export const updateProduct = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    return successResponse(res, product, 'Product updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete product
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await productService.deleteProduct(req.params.id);
    return successResponse(res, product, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Update product stock
 */
export const updateProductStock = async (req, res, next) => {
  try {
    const { stock } = req.body;

    if (stock === undefined || stock === null) {
      return errorResponse(res, 'Stock value is required', 400);
    }

    const product = await productService.updateProductStock(req.params.id, stock);
    return successResponse(res, product, 'Product stock updated successfully');
  } catch (error) {
    next(error);
  }
};

