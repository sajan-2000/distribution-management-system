import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CustomerLayout } from '../../components/Layout/CustomerLayout';
import { OrderStatusBadge } from '../../components/OrderStatusBadge';
import { orderApi } from '../../services/orderApi';
import './OrderDetailPage.css';

export const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    } catch (err) {
      setError(err.message || 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="loading">Loading order details...</div>
      </CustomerLayout>
    );
  }

  if (error || !order) {
    return (
      <CustomerLayout>
        <div className="error-message">{error || 'Order not found'}</div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="order-detail">
        <Link to="/customer/orders" className="back-link">
          ← Back to Orders
        </Link>

        <div className="order-header-section">
          <div>
            <h1>Order #{order._id.slice(-8)}</h1>
            <p className="order-date">
              Placed on {new Date(order.createdAt).toLocaleString()}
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

          <div className="order-status-info">
            <h2>Order Information</h2>
            <div className="info-item">
              <strong>Status:</strong>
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
            {order.notes && (
              <div className="info-item">
                <strong>Notes:</strong>
                <p>{order.notes}</p>
              </div>
            )}
          </div>
        </div>

        {order.paymentStatus === 'Unpaid' && order.status !== 'On Hold' && (
          <div className="payment-section">
            <Link
              to={`/customer/orders/${order._id}/checkout`}
              className="btn-primary"
            >
              Pay Now
            </Link>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

