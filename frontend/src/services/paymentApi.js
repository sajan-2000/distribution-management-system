import apiClient from './apiClient';

export const paymentApi = {
  createRazorpayOrder: (orderId) => apiClient.post('/payments/create-order', { orderId }),
  verifyPayment: (data) => apiClient.post('/payments/verify', data),
};

