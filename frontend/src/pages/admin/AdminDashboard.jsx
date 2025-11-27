import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/Layout/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import './AdminDashboard.css';

export const AdminDashboard = () => {
  const { user } = useAuth();

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        <h1>Admin Dashboard</h1>
        <p className="dashboard-subtitle">Welcome, {user?.name}!</p>

        <div className="dashboard-actions">
          <Link to="/admin/products" className="dashboard-card">
            <h3>Manage Products</h3>
            <p>Add, edit, and manage products</p>
          </Link>
          <Link to="/admin/orders" className="dashboard-card">
            <h3>Manage Orders</h3>
            <p>View and update order statuses</p>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
};

