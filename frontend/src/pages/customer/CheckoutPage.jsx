import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomerLayout } from '../../components/Layout/CustomerLayout';
import { orderApi } from '../../services/orderApi';
import { paymentApi } from '../../services/paymentApi';
import './CheckoutPage.css';

export const CheckoutPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrder();
    loadRazorpayScript();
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

  const loadRazorpayScript = () => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onerror = () => {
      setError('Failed to load Razorpay SDK');
    };
    document.body.appendChild(script);
  };

  const handlePayment = async () => {
    if (!order) return;

    if (order.paymentStatus === 'Paid') {
      setError('Order is already paid');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      // Step 1: Create Razorpay order
      const response = await paymentApi.createRazorpayOrder(order._id);
      const { razorpayOrderId, amount, currency, keyId } = response.data;

      // Step 2: Open Razorpay checkout
      const options = {
        key: keyId,
        amount: Math.round(amount * 100), // Convert to paise
        currency: currency,
        name: 'Distribution Management System',
        description: `Order #${order._id.slice(-8)}`,
        order_id: razorpayOrderId,
        handler: async function (response) {
          // Step 3: Verify payment on backend
          try {
            await paymentApi.verifyPayment({
              orderId: order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            // Payment successful
            navigate(`/customer/orders/${order._id}`, {
              state: { paymentSuccess: true },
            });
          } catch (err) {
            setError(err.message || 'Payment verification failed');
            setProcessing(false);
          }
        },
        prefill: {
          name: 'Customer',
          email: 'customer@example.com',
        },
        theme: {
          color: '#3b82f6',
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.message || 'Failed to initiate payment');
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="loading">Loading checkout...</div>
      </CustomerLayout>
    );
  }

  if (error && !order) {
    return (
      <CustomerLayout>
        <div className="error-message">{error}</div>
      </CustomerLayout>
    );
  }

  if (!order) {
    return (
      <CustomerLayout>
        <div className="error-message">Order not found</div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="checkout">
        <h1>Checkout</h1>

        <div className="checkout-content">
          <div className="order-summary">
            <h2>Order Summary</h2>
            <div className="summary-item">
              <span>Order ID:</span>
              <span>#{order._id.slice(-8)}</span>
            </div>
            <div className="summary-items">
              <h3>Items:</h3>
              {order.items.map((item, index) => (
                <div key={index} className="summary-item">
                  <span>
                    {item.product?.name || 'Product'} × {item.quantity}
                  </span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="summary-total">
              <span>Total Amount:</span>
              <span>₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="payment-section">
            <h2>Payment</h2>
            {error && <div className="error-message">{error}</div>}
            <p className="payment-info">
              Click the button below to proceed with payment via Razorpay.
            </p>
            <button
              onClick={handlePayment}
              disabled={processing || order.paymentStatus === 'Paid'}
              className="btn-pay"
            >
              {processing
                ? 'Processing...'
                : order.paymentStatus === 'Paid'
                ? 'Already Paid'
                : `Pay ₹${order.totalAmount.toFixed(2)}`}
            </button>
            {order.paymentStatus === 'Paid' && (
              <p className="success-message">This order has already been paid.</p>
            )}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

