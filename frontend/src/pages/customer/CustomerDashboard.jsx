import { Link } from 'react-router-dom';
import { CustomerLayout } from '../../components/Layout/CustomerLayout';
import { useAuth } from '../../hooks/useAuth';
import './CustomerDashboard.css';

export const CustomerDashboard = () => {
  const { user } = useAuth();

  return (
    <CustomerLayout>
      <div className="dashboard">
        <h1>Welcome, {user?.name}!</h1>
        <p className="dashboard-subtitle">Manage your orders and track deliveries</p>

        <div className="dashboard-actions">
          <Link to="/customer/create-order" className="dashboard-card">
            <h3>Create New Order</h3>
            <p>Place a new order for products</p>
          </Link>
          <Link to="/customer/orders" className="dashboard-card">
            <h3>My Orders</h3>
            <p>View and track your orders</p>
          </Link>
        </div>
      </div>
    </CustomerLayout>
  );
};

