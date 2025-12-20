import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { createRazorpayOrder, verifyRazorpayPayment } from '../../services/paymentService';
import { getBookingById } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading/Loading';
import './Payment.css';

const Payment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!booking);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  useEffect(() => {
    if (!booking && bookingId) {
      fetchBooking();
    }
    // Load Razorpay script
    loadRazorpayScript();
  }, [bookingId]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (document.getElementById('razorpay-script')) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.id = 'razorpay-script';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const fetchBooking = async () => {
    try {
      setLoading(true);
      const data = await getBookingById(bookingId);
      setBooking(data.data);
    } catch (err) {
      setError('Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      setProcessing(true);
      setError('');

      // Create Razorpay order
      const orderResponse = await createRazorpayOrder(booking._id);
      const { orderId, amount, currency, keyId } = orderResponse.data;

      // Configure Razorpay options
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'Rent Kadai',
        description: `Booking for ${booking.vehicleId?.brand} ${booking.vehicleId?.model}`,
        image: '/logo.png',
        order_id: orderId,
        handler: async function (response) {
          try {
            // Verify payment on server
            const verifyResponse = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId: booking._id
            });

            setTransactionId(response.razorpay_payment_id);
            setPaymentSuccess(true);
          } catch (err) {
            setError('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        notes: {
          bookingId: booking._id,
          vehicleName: `${booking.vehicleId?.brand} ${booking.vehicleId?.model}`
        },
        theme: {
          color: '#00d4ff',
          backdrop_color: 'rgba(10, 10, 26, 0.9)'
        },
        modal: {
          ondismiss: function() {
            setProcessing(false);
          }
        }
      };

      // Open Razorpay checkout
      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function (response) {
        setError(`Payment failed: ${response.error.description}`);
        setProcessing(false);
      });
      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate payment. Please try again.');
      setProcessing(false);
    }
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <Loading message="Loading payment details..." />;
  }

  if (paymentSuccess) {
    return (
      <div className="payment-page">
        <div className="container">
          <div className="payment-success">
            <div className="success-icon">✅</div>
            <h1>Payment Successful!</h1>
            <p className="transaction-id">Transaction ID: {transactionId}</p>
            
            <div className="success-details">
              <div className="detail-row">
                <span>Amount Paid</span>
                <span className="amount">₹{booking?.totalPrice}</span>
              </div>
              <div className="detail-row">
                <span>Payment Method</span>
                <span>Razorpay</span>
              </div>
              <div className="detail-row">
                <span>Vehicle</span>
                <span>{booking?.vehicleId?.brand} {booking?.vehicleId?.model}</span>
              </div>
              <div className="detail-row">
                <span>Pickup Date & Time</span>
                <span>{formatDate(booking?.startDateTime)}</span>
              </div>
            </div>

            <div className="pickup-info">
              <div className="pickup-icon">📍</div>
              <h3>Pickup Information</h3>
              <p>You can pick up your vehicle at your registered date and time from our rental shop:</p>
              <div className="shop-address">
                <strong>Rent Kadai</strong><br />
                123, Anna Salai, T. Nagar<br />
                Chennai - 600017, Tamil Nadu<br />
                📞 +91 98765 43210
              </div>
              <p className="pickup-note">Please bring a valid ID proof and your booking confirmation.</p>
            </div>

            <div className="success-actions">
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                View My Bookings
              </button>
              <button className="btn btn-outline" onClick={() => navigate('/')}>
                Browse More Bikes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="container">
        <div className="payment-container">
          {/* Order Summary */}
          <div className="order-summary">
            <h2>Order Summary</h2>
            
            {booking && (
              <>
                <div className="vehicle-info">
                  <img 
                    src={booking.vehicleId?.image || 'https://via.placeholder.com/100'} 
                    alt={booking.vehicleId?.model}
                    className="vehicle-thumb"
                  />
                  <div className="vehicle-details">
                    <h3>{booking.vehicleId?.brand} {booking.vehicleId?.model}</h3>
                    <p className="vehicle-number">{booking.vehicleId?.vehicleNumber}</p>
                  </div>
                </div>

                <div className="booking-details">
                  <div className="detail-item">
                    <span className="label">📅 Start</span>
                    <span className="value">{formatDate(booking.startDateTime)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">📅 End</span>
                    <span className="value">{formatDate(booking.endDateTime)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">⏱️ Duration</span>
                    <span className="value">
                      {Math.ceil((new Date(booking.endDateTime) - new Date(booking.startDateTime)) / (1000 * 60 * 60))} hours
                    </span>
                  </div>
                </div>

                <div className="price-breakdown">
                  <div className="price-row">
                    <span>Rental Charges</span>
                    <span>₹{booking.totalPrice}</span>
                  </div>
                  <div className="price-row">
                    <span>Taxes & Fees</span>
                    <span>₹0</span>
                  </div>
                  <div className="price-row total">
                    <span>Total Amount</span>
                    <span>₹{booking.totalPrice}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Payment Section */}
          <div className="payment-methods">
            <h2>Complete Payment</h2>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="razorpay-info">
              <div className="razorpay-logo">
                <img 
                  src="https://razorpay.com/assets/razorpay-glyph.svg" 
                  alt="Razorpay"
                  style={{ width: '50px', height: '50px' }}
                />
              </div>
              <div className="razorpay-text">
                <h3>Pay securely with Razorpay</h3>
                <p>Multiple payment options available:</p>
                <div className="payment-options">
                  <span className="payment-option">💳 Credit/Debit Card</span>
                  <span className="payment-option">📱 UPI</span>
                  <span className="payment-option">🏦 Net Banking</span>
                  <span className="payment-option">👛 Wallets</span>
                </div>
              </div>
            </div>

            <button 
              className="btn btn-primary btn-pay"
              onClick={handlePayment}
              disabled={processing}
            >
              {processing ? (
                <>
                  <span className="spinner"></span>
                  Processing...
                </>
              ) : (
                `Pay ₹${booking?.totalPrice || 0}`
              )}
            </button>

            <p className="secure-note">
              🔒 Your payment is secured with Razorpay's 256-bit encryption
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
