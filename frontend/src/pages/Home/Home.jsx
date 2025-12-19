import { useState, useEffect } from 'react';
import { getVehicles } from '../../services/vehicleService';
import VehicleCard from '../../components/VehicleCard/VehicleCard';
import Loading from '../../components/Loading/Loading';
import './Home.css';

const Home = () => {
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [filter, setFilter] = useState({
    status: '',
    brand: ''
  });

  // Vehicle type categories
  const vehicleCategories = {
    all: { name: 'All Bikes', icon: '🏍️' },
    scooty: { name: 'Scooties', icon: '🛵' },
    bike: { name: 'Commuter', icon: '🚲' },
    sports: { name: 'Sports', icon: '🏎️' },
    cruiser: { name: 'Cruiser', icon: '🚀' },
    adventure: { name: 'Adventure', icon: '🏔️' }
  };

  const vehicleTypeKeywords = {
    scooty: ['Activa', 'Jupiter', 'Access', 'Fascino', 'Ntorq', 'Dio', 'Destini', 'Pleasure', 'Burgman'],
    bike: ['Splendor', 'Shine', 'Platina', 'Radeon', 'Pulsar 150', 'FZ', 'Apache RTR 160'],
    sports: ['Ninja', 'R15', 'RC 200', 'Duke', 'RR 310', 'MT-15', 'NS200'],
    cruiser: ['Classic', 'Bullet', 'Meteor', 'Avenger', 'Hunter', 'GT 650', 'GT650'],
    adventure: ['Himalayan', 'Adventure', 'Xpulse', 'GS']
  };

  const getVehicleCategory = (model) => {
    for (const [category, keywords] of Object.entries(vehicleTypeKeywords)) {
      if (keywords.some(keyword => model?.toLowerCase().includes(keyword.toLowerCase()))) {
        return category;
      }
    }
    return 'bike';
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [vehicles, searchTerm, activeCategory, priceRange, sortBy, filter]);

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await getVehicles();
      setVehicles(data.data);
      setFilteredVehicles(data.data);
    } catch (err) {
      setError('Failed to load vehicles. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...vehicles];

    // Search filter
    if (searchTerm) {
      result = result.filter(v => 
        v.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (activeCategory !== 'all') {
      result = result.filter(v => getVehicleCategory(v.model) === activeCategory);
    }

    // Status filter
    if (filter.status) {
      result = result.filter(v => v.status === filter.status);
    }

    // Brand filter
    if (filter.brand) {
      result = result.filter(v => v.brand === filter.brand);
    }

    // Price range filter
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number);
      result = result.filter(v => v.pricePerHour >= min && (max ? v.pricePerHour <= max : true));
    }

    // Sorting
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.pricePerHour - b.pricePerHour);
        break;
      case 'price-high':
        result.sort((a, b) => b.pricePerHour - a.pricePerHour);
        break;
      case 'name':
        result.sort((a, b) => `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`));
        break;
      default:
        break;
    }

    setFilteredVehicles(result);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilter(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setActiveCategory('all');
    setPriceRange('all');
    setSortBy('default');
    setFilter({ status: '', brand: '' });
  };

  // Get unique brands from vehicles
  const brands = [...new Set(vehicles.map(v => v.brand))].sort();

  // Stats
  const availableCount = vehicles.filter(v => v.status === 'Available').length;
  const categoryCounts = Object.keys(vehicleCategories).reduce((acc, cat) => {
    if (cat === 'all') {
      acc[cat] = vehicles.length;
    } else {
      acc[cat] = vehicles.filter(v => getVehicleCategory(v.model) === cat).length;
    }
    return acc;
  }, {});

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="container">
          <div className="hero-content">
            <span className="hero-badge">🏍️ Premium Bike Rentals</span>
            <h1>Rent Your Ride, Your Way</h1>
            <p>Discover the freedom of the road with our premium bike rentals. Affordable rates, flexible hours, hassle-free booking.</p>

            <div className="hero-stats">
              <div className="hero-stat">
                <span className="stat-number">{vehicles.length}</span>
                <span className="stat-label">Total Bikes</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">{availableCount}</span>
                <span className="stat-label">Available Now</span>
              </div>
              <div className="hero-stat">
                <span className="stat-number">{brands.length}</span>
                <span className="stat-label">Brands</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Quick Booking</h3>
              <p>Book your bike in under 2 minutes with our simple process</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Best Prices</h3>
              <p>Competitive hourly rates with no hidden charges</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>Safe & Secure</h3>
              <p>Well-maintained bikes with full insurance coverage</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🕐</div>
              <h3>Flexible Hours</h3>
              <p>Rent by the hour - pay only for what you use</p>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicles Section */}
      <section className="vehicles-section" id="vehicles">
        <div className="container">
          <div className="section-header">
            <h2>Our Fleet</h2>
            <p>Choose from our wide range of well-maintained bikes</p>
          </div>

          {/* Category Tabs */}
          <div className="category-tabs">
            {Object.entries(vehicleCategories).map(([key, { name, icon }]) => (
              <button
                key={key}
                className={`category-tab ${activeCategory === key ? 'active' : ''}`}
                onClick={() => setActiveCategory(key)}
              >
                <span className="tab-icon">{icon}</span>
                <span className="tab-name">{name}</span>
                <span className="tab-count">{categoryCounts[key] || 0}</span>
              </button>
            ))}
          </div>

          {/* Filters Bar */}
          <div className="filters-bar">
            <div className="filters-left">
              <div className="filter-group">
                <select 
                  name="status" 
                  value={filter.status} 
                  onChange={handleFilterChange}
                  className="form-select"
                >
                  <option value="">All Status</option>
                  <option value="Available">✅ Available</option>
                  <option value="Booked">🔒 Booked</option>
                  <option value="Maintenance">🔧 Maintenance</option>
                </select>
              </div>
              <div className="filter-group">
                <select 
                  name="brand" 
                  value={filter.brand} 
                  onChange={handleFilterChange}
                  className="form-select"
                >
                  <option value="">All Brands</option>
                  {brands.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <select 
                  value={priceRange} 
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="form-select"
                >
                  <option value="all">All Prices</option>
                  <option value="0-50">₹0 - ₹50/hr</option>
                  <option value="50-100">₹50 - ₹100/hr</option>
                  <option value="100-150">₹100 - ₹150/hr</option>
                  <option value="150-999">₹150+/hr</option>
                </select>
              </div>
            </div>
            <div className="filters-right">
              <div className="filter-group">
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select"
                >
                  <option value="default">Sort By</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
              {(searchTerm || activeCategory !== 'all' || priceRange !== 'all' || sortBy !== 'default' || filter.status || filter.brand) && (
                <button className="clear-filters" onClick={clearFilters}>
                  ✕ Clear All
                </button>
              )}
            </div>
          </div>

          {/* Results Info */}
          <div className="results-info">
            <span className="results-count">
              Showing <strong>{filteredVehicles.length}</strong> of {vehicles.length} bikes
            </span>
            {searchTerm && (
              <span className="search-term">for "{searchTerm}"</span>
            )}
          </div>

          {/* Vehicle Grid */}
          {loading ? (
            <Loading message="Loading vehicles..." />
          ) : error ? (
            <div className="alert alert-error">{error}</div>
          ) : filteredVehicles.length === 0 ? (
            <div className="no-vehicles">
              <div className="no-vehicles-icon">🔍</div>
              <h3>No bikes found</h3>
              <p>Try adjusting your filters or search term</p>
              <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <div className="vehicles-grid">
              {filteredVehicles.map(vehicle => (
                <VehicleCard key={vehicle._id} vehicle={vehicle} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
