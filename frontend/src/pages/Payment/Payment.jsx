import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { processPayment } from '../../services/paymentService';
import { getBookingById } from '../../services/bookingService';
import Loading from '../../components/Loading/Loading';
import './Payment.css';

const Payment = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [booking, setBooking] = useState(location.state?.booking || null);
  const [loading, setLoading] = useState(!booking);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({
    upiId: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardName: '',
    bankName: ''
  });
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  useEffect(() => {
    if (!booking && bookingId) {
      fetchBooking();
    }
  }, [bookingId]);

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

  const handlePaymentMethodSelect = (method) => {
    setPaymentMethod(method);
    setError('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentDetails(prev => ({ ...prev, [name]: value }));
  };

  const validatePayment = () => {
    if (!paymentMethod) {
      setError('Please select a payment method');
      return false;
    }

    if (paymentMethod === 'UPI' && !paymentDetails.upiId) {
      setError('Please enter UPI ID');
      return false;
    }

    if (paymentMethod === 'Card') {
      if (!paymentDetails.cardNumber || paymentDetails.cardNumber.length < 16) {
        setError('Please enter valid card number');
        return false;
      }
      if (!paymentDetails.cardExpiry) {
        setError('Please enter card expiry');
        return false;
      }
      if (!paymentDetails.cardCvv || paymentDetails.cardCvv.length < 3) {
        setError('Please enter valid CVV');
        return false;
      }
    }

    if (paymentMethod === 'NetBanking' && !paymentDetails.bankName) {
      setError('Please select a bank');
      return false;
    }

    return true;
  };

  const handlePayment = async () => {
    if (!validatePayment()) return;

    try {
      setProcessing(true);
      setError('');

      const details = {};
      if (paymentMethod === 'UPI') {
        details.upiId = paymentDetails.upiId;
      } else if (paymentMethod === 'Card') {
        details.cardLast4 = paymentDetails.cardNumber.slice(-4);
      } else if (paymentMethod === 'NetBanking') {
        details.bankName = paymentDetails.bankName;
      }

      const response = await processPayment(booking._id, paymentMethod, details);
      
      setTransactionId(response.data.payment.transactionId);
      setPaymentSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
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
                <span>{paymentMethod}</span>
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

          {/* Payment Methods */}
          <div className="payment-methods">
            <h2>Select Payment Method</h2>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="methods-list">
              {/* UPI */}
              <div 
                className={`method-card ${paymentMethod === 'UPI' ? 'selected' : ''}`}
                onClick={() => handlePaymentMethodSelect('UPI')}
              >
                <div className="method-header">
                  <span className="method-icon">📱</span>
                  <span className="method-name">UPI</span>
                  <span className="method-check">{paymentMethod === 'UPI' ? '✓' : ''}</span>
                </div>
                {paymentMethod === 'UPI' && (
                  <div className="method-form">
                    <input
                      type="text"
                      name="upiId"
                      placeholder="Enter UPI ID (e.g., name@upi)"
                      value={paymentDetails.upiId}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                    <div className="upi-apps">
                      <span className="upi-app">GPay</span>
                      <span className="upi-app">PhonePe</span>
                      <span className="upi-app">Paytm</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Card */}
              <div 
                className={`method-card ${paymentMethod === 'Card' ? 'selected' : ''}`}
                onClick={() => handlePaymentMethodSelect('Card')}
              >
                <div className="method-header">
                  <span className="method-icon">💳</span>
                  <span className="method-name">Credit / Debit Card</span>
                  <span className="method-check">{paymentMethod === 'Card' ? '✓' : ''}</span>
                </div>
                {paymentMethod === 'Card' && (
                  <div className="method-form">
                    <input
                      type="text"
                      name="cardNumber"
                      placeholder="Card Number"
                      value={paymentDetails.cardNumber}
                      onChange={handleInputChange}
                      maxLength="16"
                      className="form-input"
                    />
                    <div className="card-row">
                      <input
                        type="text"
                        name="cardExpiry"
                        placeholder="MM/YY"
                        value={paymentDetails.cardExpiry}
                        onChange={handleInputChange}
                        maxLength="5"
                        className="form-input"
                      />
                      <input
                        type="password"
                        name="cardCvv"
                        placeholder="CVV"
                        value={paymentDetails.cardCvv}
                        onChange={handleInputChange}
                        maxLength="4"
                        className="form-input"
                      />
                    </div>
                    <input
                      type="text"
                      name="cardName"
                      placeholder="Name on Card"
                      value={paymentDetails.cardName}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  </div>
                )}
              </div>

              {/* Net Banking */}
              <div 
                className={`method-card ${paymentMethod === 'NetBanking' ? 'selected' : ''}`}
                onClick={() => handlePaymentMethodSelect('NetBanking')}
              >
                <div className="method-header">
                  <span className="method-icon">🏦</span>
                  <span className="method-name">Net Banking</span>
                  <span className="method-check">{paymentMethod === 'NetBanking' ? '✓' : ''}</span>
                </div>
                {paymentMethod === 'NetBanking' && (
                  <div className="method-form">
                    <select
                      name="bankName"
                      value={paymentDetails.bankName}
                      onChange={handleInputChange}
                      className="form-select"
                    >
                      <option value="">Select Bank</option>
                      <option value="SBI">State Bank of India</option>
                      <option value="HDFC">HDFC Bank</option>
                      <option value="ICICI">ICICI Bank</option>
                      <option value="Axis">Axis Bank</option>
                      <option value="Kotak">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Wallet */}
              <div 
                className={`method-card ${paymentMethod === 'Wallet' ? 'selected' : ''}`}
                onClick={() => handlePaymentMethodSelect('Wallet')}
              >
                <div className="method-header">
                  <span className="method-icon">👛</span>
                  <span className="method-name">Wallet</span>
                  <span className="method-check">{paymentMethod === 'Wallet' ? '✓' : ''}</span>
                </div>
                {paymentMethod === 'Wallet' && (
                  <div className="method-form">
                    <div className="wallet-options">
                      <button className="wallet-btn">Paytm</button>
                      <button className="wallet-btn">Amazon Pay</button>
                      <button className="wallet-btn">Mobikwik</button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button 
              className="btn btn-primary btn-pay"
              onClick={handlePayment}
              disabled={processing || !paymentMethod}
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
              🔒 Your payment is secured with 256-bit encryption
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
