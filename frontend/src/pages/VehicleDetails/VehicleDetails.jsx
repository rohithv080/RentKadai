import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getVehicle } from '../../services/vehicleService';
import { calculatePrice, createBooking } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading/Loading';
import './VehicleDetails.css';

const VehicleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingData, setBookingData] = useState({
    startDate: '',
    startTime: '',
    endDate: '',
    endTime: ''
  });
  const [priceInfo, setPriceInfo] = useState(null);
  const [calculating, setCalculating] = useState(false);
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetchVehicle();
  }, [id]);

  const fetchVehicle = async () => {
    try {
      setLoading(true);
      const data = await getVehicle(id);
      setVehicle(data.data);
    } catch (err) {
      setError('Failed to load vehicle details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookingData(prev => ({ ...prev, [name]: value }));
    setBookingError('');
    setPriceInfo(null);
  };

  // Calculate price when dates/times change
  const handleCalculatePrice = async () => {
    const { startDate, startTime, endDate, endTime } = bookingData;
    
    if (!startDate || !startTime || !endDate || !endTime) {
      setBookingError('Please fill all date and time fields');
      return;
    }

    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(`${endDate}T${endTime}`);
    const now = new Date();

    if (startDateTime < now) {
      setBookingError('Start time cannot be in the past');
      return;
    }

    if (endDateTime <= startDateTime) {
      setBookingError('End time must be after start time');
      return;
    }

    try {
      setCalculating(true);
      setBookingError('');
      const data = await calculatePrice(id, startDateTime.toISOString(), endDateTime.toISOString());
      setPriceInfo(data.data);
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Failed to calculate price');
    } finally {
      setCalculating(false);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }

    if (!priceInfo) {
      setBookingError('Please calculate price first');
      return;
    }

    const { startDate, startTime, endDate, endTime } = bookingData;
    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(`${endDate}T${endTime}`);

    try {
      setBooking(true);
      setBookingError('');
      
      const response = await createBooking({
        vehicleId: id,
        startDateTime: startDateTime.toISOString(),
        endDateTime: endDateTime.toISOString()
      });

      // Navigate to payment page with booking data
      navigate(`/payment/${response.data._id}`, { 
        state: { booking: response.data }
      });
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  // Get minimum date (today)
  const getMinDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  if (loading) return <Loading message="Loading vehicle details..." />;
  if (error) return <div className="container py-4"><div className="alert alert-error">{error}</div></div>;
  if (!vehicle) return null;

  return (
    <div className="vehicle-details-page">
      <div className="container">
        <div className="vehicle-details-grid">
          {/* Vehicle Info */}
          <div className="vehicle-info-section">
            <div className="vehicle-image-large">
              <img 
                src={vehicle.image || '/images/default-bike.png'} 
                alt={`${vehicle.brand} ${vehicle.model}`}
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/600x400?text=Bike+Image';
                }}
              />
              <span className={`badge badge-${vehicle.status === 'Available' ? 'success' : 'danger'}`}>
                {vehicle.status}
              </span>
            </div>

            <div className="vehicle-info-card">
              <h1>{vehicle.brand} {vehicle.model}</h1>
              <p className="vehicle-number">{vehicle.vehicleNumber}</p>
              
              <div className="vehicle-price-large">
                <span className="price">₹{vehicle.pricePerHour}</span>
                <span className="unit">/hour</span>
              </div>

              {/* Show availability info for booked vehicles */}
              {vehicle.status === 'Booked' && (
                <div className="availability-info">
                  <div className="availability-icon">🕐</div>
                  <div className="availability-text">
                    <p className="availability-label">This bike is currently rented</p>
                    {vehicle.availableFrom ? (
                      <p className="availability-time">
                        Available from: <strong>{new Date(vehicle.availableFrom).toLocaleDateString('en-IN', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}</strong> at <strong>{new Date(vehicle.availableFrom).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}</strong>
                      </p>
                    ) : (
                      <p className="availability-time">Please check back later for availability</p>
                    )}
                  </div>
                </div>
              )}

              {vehicle.description && (
                <div className="vehicle-description">
                  <h3>Description</h3>
                  <p>{vehicle.description}</p>
                </div>
              )}

              <div className="vehicle-features">
                <h3>Features</h3>
                <ul>
                  <li>✓ Well Maintained</li>
                  <li>✓ Fuel Included</li>
                  <li>✓ Helmet Provided</li>
                  <li>✓ Insurance Covered</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="booking-section">
            <div className="booking-card">
              <h2>Book This Bike</h2>
              
              {bookingSuccess ? (
                <div className="booking-success">
                  <div className="success-icon">✓</div>
                  <h3>Booking Confirmed!</h3>
                  <p>Redirecting to your dashboard...</p>
                </div>
              ) : (
                <>
                  {bookingError && <div className="alert alert-error">{bookingError}</div>}

                  <div className="booking-form">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Start Date</label>
                        <input
                          type="date"
                          name="startDate"
                          value={bookingData.startDate}
                          onChange={handleChange}
                          min={getMinDate()}
                          className="form-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Start Time</label>
                        <input
                          type="time"
                          name="startTime"
                          value={bookingData.startTime}
                          onChange={handleChange}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">End Date</label>
                        <input
                          type="date"
                          name="endDate"
                          value={bookingData.endDate}
                          onChange={handleChange}
                          min={bookingData.startDate || getMinDate()}
                          className="form-input"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">End Time</label>
                        <input
                          type="time"
                          name="endTime"
                          value={bookingData.endTime}
                          onChange={handleChange}
                          className="form-input"
                        />
                      </div>
                    </div>

                    <button 
                      onClick={handleCalculatePrice}
                      className="btn btn-outline btn-block"
                      disabled={calculating}
                    >
                      {calculating ? 'Calculating...' : 'Calculate Price'}
                    </button>

                    {priceInfo && (
                      <div className="price-summary">
                        <h3>Price Summary</h3>
                        <div className="price-row">
                          <span>Duration</span>
                          <span>{priceInfo.hours} hour(s)</span>
                        </div>
                        <div className="price-row">
                          <span>Rate</span>
                          <span>₹{priceInfo.pricePerHour}/hr</span>
                        </div>
                        <div className="price-row total">
                          <span>Total</span>
                          <span>₹{priceInfo.totalPrice}</span>
                        </div>
                      </div>
                    )}

                    <button 
                      onClick={handleBooking}
                      className="btn btn-primary btn-block btn-lg"
                      disabled={booking || !priceInfo || vehicle.status !== 'Available'}
                    >
                      {booking ? 'Processing...' : isAuthenticated() ? 'Confirm Booking' : 'Login to Book'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleDetails;
