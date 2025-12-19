import { Link } from 'react-router-dom';
import './VehicleCard.css';

const VehicleCard = ({ vehicle }) => {
  const { _id, brand, model, pricePerHour, status, image, vehicleNumber } = vehicle;

  const getStatusClass = (status) => {
    switch (status) {
      case 'Available':
        return 'badge-success';
      case 'Booked':
        return 'badge-warning';
      case 'Maintenance':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Available':
        return '✅';
      case 'Booked':
        return '🔒';
      case 'Maintenance':
        return '🔧';
      default:
        return '📍';
    }
  };

  return (
    <div className="vehicle-card card">
      <div className="vehicle-image">
        <img 
          src={image || '/images/default-bike.png'} 
          alt={`${brand} ${model}`}
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x200?text=Bike+Image';
          }}
        />
        <span className={`badge ${getStatusClass(status)}`}>
          {getStatusIcon(status)} {status}
        </span>
        <div className="vehicle-overlay">
          <Link to={`/vehicles/${_id}`} className="view-details">
            👁️ View Details
          </Link>
        </div>
      </div>
      
      <div className="card-body">
        <div className="vehicle-header">
          <h3 className="vehicle-name">{brand} {model}</h3>
          <span className="vehicle-number">🏍️ {vehicleNumber}</span>
        </div>
        
        <div className="vehicle-footer">
          <div className="vehicle-price">
            <span className="price-amount">₹{pricePerHour}</span>
            <span className="price-unit">/hour</span>
          </div>

          <Link 
            to={status === 'Available' ? `/vehicles/${_id}` : '#'} 
            className={`btn btn-primary btn-book ${status !== 'Available' ? 'btn-disabled' : ''}`}
          >
            {status === 'Available' ? '🚀 Book Now' : '❌ Unavailable'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
