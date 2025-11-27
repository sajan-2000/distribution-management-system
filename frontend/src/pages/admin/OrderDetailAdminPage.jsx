import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AdminLayout } from '../../components/Layout/AdminLayout';
import { OrderStatusBadge } from '../../components/OrderStatusBadge';
import { orderApi } from '../../services/orderApi';
import './OrderDetailAdminPage.css';

export const OrderDetailAdminPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    fetchOrder();
    // Poll for updates every 15 seconds
    const interval = setInterval(fetchOrder, 15000);
    return () => clearInterval(interval);
  }, [id]);

  const fetchOrder = async () => {
    try {
      const response = await orderApi.getById(id);
      setOrder(response.data);
      setNewStatus(response.data.status);
    } catch (err) {
      setError(err.message || 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!newStatus || newStatus === order.status) {
      return;
    }

    setUpdating(true);
    setError('');

    try {
      await orderApi.updateStatus(id, newStatus);
      fetchOrder();
    } catch (err) {
      setError(err.message || 'Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="loading">Loading order details...</div>
      </AdminLayout>
    );
  }

  if (error && !order) {
    return (
      <AdminLayout>
        <div className="error-message">{error}</div>
      </AdminLayout>
    );
  }

  if (!order) {
    return (
      <AdminLayout>
        <div className="error-message">Order not found</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="order-detail-admin">
        <Link to="/admin/orders" className="back-link">
          ← Back to Orders
        </Link>

        <div className="order-header-section">
          <div>
            <h1>Order #{order._id.slice(-8)}</h1>
            <p className="order-date">
              Created on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="order-info-grid">
          <div className="order-items">
            <h2>Order Items</h2>
            <div className="items-list">
              {order.items.map((item, index) => (
                <div key={index} className="item-row">
                  <div>
                    <h4>{item.product?.name || 'Product'}</h4>
                    <p>₹{item.price} × {item.quantity}</p>
                    {item.product && (
                      <p className="stock-info">
                        Available Stock: {item.product.stock}
                      </p>
                    )}
                  </div>
                  <p className="item-total">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div className="order-total">
              <strong>Total: ₹{order.totalAmount.toFixed(2)}</strong>
            </div>
          </div>

          <div className="order-actions">
            <h2>Order Information</h2>
            <div className="info-item">
              <strong>Customer:</strong>
              <p>{order.customer?.name || 'N/A'}</p>
              <p className="customer-email">{order.customer?.email}</p>
            </div>
            <div className="info-item">
              <strong>Current Status:</strong>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="info-item">
              <strong>Payment Status:</strong>
              <span
                className={
                  order.paymentStatus === 'Paid' ? 'paid' : 'unpaid'
                }
              >
                {order.paymentStatus}
              </span>
            </div>

            <div className="status-update">
              <h3>Update Status</h3>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="status-select"
              >
                <option value="Pending">Pending</option>
                <option value="On Hold">On Hold</option>
                <option value="Processing">Processing</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
                <option value="Rejected">Rejected</option>
              </select>
              <button
                onClick={handleStatusUpdate}
                disabled={updating || newStatus === order.status}
                className="btn-update"
              >
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>

            {order.notes && (
              <div className="info-item">
                <strong>Notes:</strong>
                <p>{order.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

