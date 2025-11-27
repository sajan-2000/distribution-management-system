import { useState, useEffect, useRef } from 'react';
import { orderApi } from '../services/orderApi';
import { useAuth } from './useAuth';

export const useOrdersPolling = (interval = 15000) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const intervalRef = useRef(null);

  const fetchOrders = async () => {
    try {
      setError(null);
      const response = await orderApi.getMyOrders();
      setOrders(response.data || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'customer') {
      setLoading(false);
      return;
    }

    // Initial fetch
    fetchOrders();

    // Set up polling
    intervalRef.current = setInterval(fetchOrders, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [user, interval]);

  return { orders, loading, error, refetch: fetchOrders };
};

