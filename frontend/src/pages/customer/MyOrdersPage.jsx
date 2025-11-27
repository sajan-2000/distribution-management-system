import { Link } from 'react-router-dom';
import { CustomerLayout } from '../../components/Layout/CustomerLayout';
import { OrderStatusBadge } from '../../components/OrderStatusBadge';
import { useOrdersPolling } from '../../hooks/useOrdersPolling';
import './MyOrdersPage.css';

export const MyOrdersPage = () => {
  const { orders, loading, error } = useOrdersPolling();

  if (loading) {
    return (
      <CustomerLayout>
        <div className="loading">Loading orders...</div>
      </CustomerLayout>
    );
  }

  if (error) {
    return (
      <CustomerLayout>
        <div className="error-message">{error}</div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="my-orders">
        <h1>My Orders</h1>

        {orders.length === 0 ? (
          <div className="empty-state">
            <p>You have no orders yet.</p>
            <Link to="/customer/create-order" className="btn-primary">
              Create Your First Order
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <Link
                key={order._id}
                to={`/customer/orders/${order._id}`}
                className="order-card"
              >
                <div className="order-header">
                  <div>
                    <h3>Order #{order._id.slice(-8)}</h3>
                    <p className="order-date">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="order-details">
                  <p>
                    <strong>Total:</strong> ₹{order.totalAmount.toFixed(2)}
                  </p>
                  <p>
                    <strong>Payment:</strong>{' '}
                    <span
                      className={
                        order.paymentStatus === 'Paid' ? 'paid' : 'unpaid'
                      }
                    >
                      {order.paymentStatus}
                    </span>
                  </p>
                  <p>
                    <strong>Items:</strong> {order.items.length} item(s)
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

