import Product from '../models/Product.js';
import logger from '../utils/logger.js';

// Get all products (with optional filters)
export const getAllProducts = async (filters = {}) => {
  const { isActive, search } = filters;
  const query = {};

  if (isActive !== undefined) {
    query.isActive = isActive === 'true';
  }

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const products = await Product.find(query).sort({ createdAt: -1 });
  return products;
};

// Get product by ID
export const getProductById = async (productId) => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new Error('Product not found');
  }
  return product;
};

// Create a new product
export const createProduct = async (productData) => {
  const product = await Product.create(productData);
  logger.info(`Product created: ${product._id} - ${product.name}`);
  return product;
};

// Update product
export const updateProduct = async (productId, updateData) => {
  const product = await Product.findByIdAndUpdate(
    productId,
    updateData,
    { new: true, runValidators: true }
  );

  if (!product) {
    throw new Error('Product not found');
  }

  logger.info(`Product updated: ${product._id} - ${product.name}`);
  return product;
};

// Delete product (soft delete by setting isActive to false)
export const deleteProduct = async (productId) => {
  const product = await Product.findByIdAndUpdate(
    productId,
    { isActive: false },
    { new: true }
  );

  if (!product) {
    throw new Error('Product not found');
  }

  logger.info(`Product deleted (soft): ${product._id} - ${product.name}`);
  return product;
};

// Update product stock
export const updateProductStock = async (productId, newStock) => {
  if (newStock < 0) {
    throw new Error('Stock cannot be negative');
  }

  const product = await Product.findByIdAndUpdate(
    productId,
    { stock: newStock },
    { new: true, runValidators: true }
  );

  if (!product) {
    throw new Error('Product not found');
  }

  logger.info(`Product stock updated: ${product._id} - ${product.name} to ${newStock}`);
  return product;
};

// Get products by IDs (for order creation)
export const getProductsByIds = async (productIds) => {
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });
  return products;
};

