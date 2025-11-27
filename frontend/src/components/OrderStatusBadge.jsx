import './OrderStatusBadge.css';

const statusColors = {
  Pending: '#888888',
  'On Hold': '#666666',
  Processing: '#444444',
  Dispatched: '#333333',
  Delivered: '#1a1a1a',
  Rejected: '#999999',
};

const statusBgColors = {
  Pending: 'transparent',
  'On Hold': 'transparent',
  Processing: 'transparent',
  Dispatched: 'transparent',
  Delivered: 'transparent',
  Rejected: 'transparent',
};

export const OrderStatusBadge = ({ status }) => {
  const color = statusColors[status] || '#6b7280';
  const bgColor = statusBgColors[status] || '#f3f4f6';

  return (
    <span
      className="order-status-badge"
      style={{
        backgroundColor: bgColor,
        color: color,
        borderColor: color,
      }}
    >
      {status}
    </span>
  );
};

