import apiClient from './apiClient';

export const orderApi = {
  create: (items) => apiClient.post('/orders', { items }),
  getAll: (params) => apiClient.get('/orders', { params }),
  getById: (id) => apiClient.get(`/orders/${id}`),
  getMyOrders: () => apiClient.get('/orders/my-orders'),
  updateStatus: (id, status) => apiClient.patch(`/orders/${id}/status`, { status }),
};

