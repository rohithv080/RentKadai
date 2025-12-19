import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMyBookings, cancelBooking } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading/Loading';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await getMyBookings();
      setBookings(data.data);
    } catch (err) {
      setError('Failed to load bookings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      setCancellingId(bookingId);
      await cancelBooking(bookingId);
      // Refresh bookings
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const formatDateTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      'Booked': 'badge-info',
      'Active': 'badge-warning',
      'Completed': 'badge-success',
      'Cancelled': 'badge-danger'
    };
    return statusClasses[status] || 'badge-info';
  };

  const canCancel = (booking) => {
    return ['Booked'].includes(booking.bookingStatus) && 
           new Date(booking.startDateTime) > new Date();
  };

  // Filter bookings
  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    if (filter === 'active') return ['Booked', 'Active'].includes(booking.bookingStatus);
    if (filter === 'completed') return booking.bookingStatus === 'Completed';
    if (filter === 'cancelled') return booking.bookingStatus === 'Cancelled';
    return true;
  });

  // Stats
  const stats = {
    total: bookings.length,
    active: bookings.filter(b => ['Booked', 'Active'].includes(b.bookingStatus)).length,
    completed: bookings.filter(b => b.bookingStatus === 'Completed').length,
    totalSpent: bookings
      .filter(b => b.bookingStatus !== 'Cancelled')
      .reduce((sum, b) => sum + b.totalPrice, 0)
  };

  if (loading) return <Loading message="Loading your bookings..." />;

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user?.name}!</h1>
            <p>Manage your bike rentals</p>
          </div>
          <Link to="/" className="btn btn-primary">
            Book New Bike
          </Link>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.active}</div>
            <div className="stat-label">Active Rentals</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.completed}</div>
            <div className="stat-label">Completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">₹{stats.totalSpent}</div>
            <div className="stat-label">Total Spent</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="filter-tabs">
          <button 
            className={`tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({bookings.length})
          </button>
          <button 
            className={`tab ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button 
            className={`tab ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
          <button 
            className={`tab ${filter === 'cancelled' ? 'active' : ''}`}
            onClick={() => setFilter('cancelled')}
          >
            Cancelled
          </button>
        </div>

        {/* Bookings List */}
        {error ? (
          <div className="alert alert-error">{error}</div>
        ) : filteredBookings.length === 0 ? (
          <div className="no-bookings">
            <div className="no-bookings-icon">📋</div>
            <h3>No bookings found</h3>
            <p>You haven't made any bookings yet.</p>
            <Link to="/" className="btn btn-primary">Browse Bikes</Link>
          </div>
        ) : (
          <div className="bookings-list">
            {filteredBookings.map(booking => (
              <div key={booking._id} className="booking-card">
                <div className="booking-vehicle">
                  <img 
                    src={booking.vehicleId?.image || 'https://via.placeholder.com/100x80?text=Bike'} 
                    alt="Vehicle"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/100x80?text=Bike';
                    }}
                  />
                  <div className="vehicle-info">
                    <h3>{booking.vehicleId?.brand} {booking.vehicleId?.model}</h3>
                    <p>{booking.vehicleId?.vehicleNumber}</p>
                  </div>
                </div>

                <div className="booking-details">
                  <div className="detail-item">
                    <span className="label">Start</span>
                    <span className="value">{formatDateTime(booking.startDateTime)}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">End</span>
                    <span className="value">{formatDateTime(booking.endDateTime)}</span>
                  </div>
                </div>

                <div className="booking-price">
                  <span className="amount">₹{booking.totalPrice}</span>
                  <span className={`badge ${getStatusBadge(booking.bookingStatus)}`}>
                    {booking.bookingStatus}
                  </span>
                  {booking.paymentStatus && (
                    <span className={`badge ${booking.paymentStatus === 'Paid' ? 'badge-success' : booking.paymentStatus === 'Pending' ? 'badge-warning' : 'badge-danger'}`}>
                      {booking.paymentStatus === 'Paid' ? '✓ Paid' : booking.paymentStatus === 'Pending' ? '⏳ Pending' : '↩ Refunded'}
                    </span>
                  )}
                </div>

                <div className="booking-actions">
                  {booking.paymentStatus === 'Pending' && booking.bookingStatus !== 'Cancelled' && (
                    <button 
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(`/payment/${booking._id}`, { state: { booking } })}
                    >
                      💳 Pay Now
                    </button>
                  )}
                  {canCancel(booking) && (
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancelBooking(booking._id)}
                      disabled={cancellingId === booking._id}
                    >
                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
