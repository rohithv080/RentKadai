import { useState, useEffect } from 'react';
import { getVehicles, createVehicle, updateVehicle, deleteVehicle } from '../../services/vehicleService';
import { getAllBookings, updateBookingStatus } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading/Loading';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import './Admin.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

const Admin = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Vehicle form state
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [vehicleForm, setVehicleForm] = useState({
    vehicleNumber: '',
    brand: '',
    model: '',
    pricePerHour: '',
    status: 'Available',
    description: '',
    image: ''
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // Chart states
  const [selectedChartType, setSelectedChartType] = useState('vehicleType');
  const [selectedTimeRange, setSelectedTimeRange] = useState('week');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [vehiclesData, bookingsData] = await Promise.all([
        getVehicles(),
        getAllBookings()
      ]);
      setVehicles(vehiclesData.data);
      setBookings(bookingsData.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
    try {
      setLoading(true);
      const data = await getVehicles();
      setVehicles(data.data);
    } catch (err) {
      setError('Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await getAllBookings();
      setBookings(data.data);
    } catch (err) {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleFormChange = (e) => {
    const { name, value } = e.target;
    setVehicleForm(prev => ({ ...prev, [name]: value }));
    setFormError('');
  };

  const resetVehicleForm = () => {
    setVehicleForm({
      vehicleNumber: '',
      brand: '',
      model: '',
      pricePerHour: '',
      status: 'Available',
      description: '',
      image: ''
    });
    setEditingVehicle(null);
    setShowVehicleForm(false);
    setFormError('');
  };

  const handleEditVehicle = (vehicle) => {
    setEditingVehicle(vehicle);
    setVehicleForm({
      vehicleNumber: vehicle.vehicleNumber,
      brand: vehicle.brand,
      model: vehicle.model,
      pricePerHour: vehicle.pricePerHour,
      status: vehicle.status,
      description: vehicle.description || '',
      image: vehicle.image || ''
    });
    setShowVehicleForm(true);
  };

  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const vehicleData = {
        ...vehicleForm,
        pricePerHour: Number(vehicleForm.pricePerHour)
      };

      if (editingVehicle) {
        await updateVehicle(editingVehicle._id, vehicleData);
      } else {
        await createVehicle(vehicleData);
      }

      resetVehicleForm();
      fetchVehicles();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;

    try {
      await deleteVehicle(id);
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete vehicle');
    }
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await updateBookingStatus(bookingId, newStatus);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const formatDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const classes = {
      'Available': 'badge-success',
      'Booked': 'badge-warning',
      'Maintenance': 'badge-danger',
      'Active': 'badge-warning',
      'Completed': 'badge-success',
      'Cancelled': 'badge-danger'
    };
    return classes[status] || 'badge-info';
  };

  // Stats
  const vehicleStats = {
    total: vehicles.length,
    available: vehicles.filter(v => v.status === 'Available').length,
    booked: vehicles.filter(v => v.status === 'Booked').length,
    maintenance: vehicles.filter(v => v.status === 'Maintenance').length
  };

  const bookingStats = {
    total: bookings.length,
    booked: bookings.filter(b => b.bookingStatus === 'Booked').length,
    active: bookings.filter(b => b.bookingStatus === 'Active').length,
    completed: bookings.filter(b => b.bookingStatus === 'Completed').length,
    cancelled: bookings.filter(b => b.bookingStatus === 'Cancelled').length,
    revenue: bookings
      .filter(b => b.bookingStatus !== 'Cancelled')
      .reduce((sum, b) => sum + b.totalPrice, 0),
    todayBookings: bookings.filter(b => {
      const today = new Date().toDateString();
      return new Date(b.createdAt).toDateString() === today;
    }).length
  };

  // Recent bookings (last 5)
  const recentBookings = bookings.slice(0, 5);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Vehicle type categories
  const vehicleTypes = {
    'Scooty': ['Activa', 'Jupiter', 'Access', 'Fascino', 'Ntorq', 'Dio', 'Destini', 'Pleasure', 'Burgman'],
    'Bike': ['Pulsar', 'Apache RTR 160', 'FZ', 'Splendor', 'Shine', 'Unicorn', 'Hornet', 'CB', 'Platina', 'Radeon', 'MT-15', 'NS200'],
    'Cruiser': ['Classic', 'Bullet', 'Meteor', 'Avenger', 'Hunter', 'GT 650', 'GT650'],
  };

  // Main categories for charts (Bike, Scooty, Cruiser, Other)
  const mainCategories = ['Bike', 'Scooty', 'Cruiser'];

  const getVehicleType = (model) => {
    for (const [type, models] of Object.entries(vehicleTypes)) {
      if (models.some(m => model?.toLowerCase().includes(m.toLowerCase()))) {
        return type;
      }
    }
    return 'Other';
  };

  // Get grouped type (only Bike, Scooty, Cruiser - rest go to Other)
  const getGroupedType = (model) => {
    const type = getVehicleType(model);
    return mainCategories.includes(type) ? type : 'Other';
  };

  // Group vehicles by type
  const vehiclesByType = vehicles.reduce((acc, v) => {
    const type = getGroupedType(v.model);
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  // Group bookings by vehicle type
  const bookingsByVehicleType = bookings.reduce((acc, b) => {
    const type = getGroupedType(b.vehicleId?.model);
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  // Revenue by vehicle type
  const revenueByVehicleType = bookings.reduce((acc, b) => {
    if (b.bookingStatus !== 'Cancelled') {
      const type = getGroupedType(b.vehicleId?.model);
      acc[type] = (acc[type] || 0) + b.totalPrice;
    }
    return acc;
  }, {});

  // Get last 7 days booking data
  const getLast7DaysData = () => {
    const days = [];
    const counts = [];
    const revenues = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      days.push(dateStr);
      
      const dayBookings = bookings.filter(b => 
        new Date(b.createdAt).toDateString() === date.toDateString()
      );
      counts.push(dayBookings.length);
      revenues.push(dayBookings.reduce((sum, b) => sum + (b.bookingStatus !== 'Cancelled' ? b.totalPrice : 0), 0));
    }
    
    return { days, counts, revenues };
  };

  const last7Days = getLast7DaysData();

  // Chart colors
  const chartColors = {
    primary: 'rgba(230, 57, 70, 0.8)',
    primaryLight: 'rgba(230, 57, 70, 0.2)',
    success: 'rgba(46, 204, 113, 0.8)',
    successLight: 'rgba(46, 204, 113, 0.2)',
    info: 'rgba(29, 53, 87, 0.8)',
    infoLight: 'rgba(29, 53, 87, 0.2)',
    warning: 'rgba(233, 196, 106, 0.8)',
    warningLight: 'rgba(233, 196, 106, 0.2)',
    purple: 'rgba(155, 89, 182, 0.8)',
    purpleLight: 'rgba(155, 89, 182, 0.2)',
  };

  // Fixed category order for charts
  const chartCategories = ['Bike', 'Scooty', 'Cruiser', 'Other'];
  
  // Chart colors mapped to categories
  const categoryColors = {
    'Bike': { bg: 'rgba(29, 53, 87, 0.8)', bgLight: 'rgba(29, 53, 87, 0.2)', border: 'rgba(29, 53, 87, 1)' },
    'Scooty': { bg: 'rgba(46, 204, 113, 0.8)', bgLight: 'rgba(46, 204, 113, 0.2)', border: 'rgba(46, 204, 113, 1)' },
    'Cruiser': { bg: 'rgba(230, 57, 70, 0.8)', bgLight: 'rgba(230, 57, 70, 0.2)', border: 'rgba(230, 57, 70, 1)' },
    'Other': { bg: 'rgba(233, 196, 106, 0.8)', bgLight: 'rgba(233, 196, 106, 0.2)', border: 'rgba(233, 196, 106, 1)' },
  };

  // Chart data configurations
  const vehicleTypeChartData = {
    labels: chartCategories,
    datasets: [{
      label: 'Number of Vehicles',
      data: chartCategories.map(cat => vehiclesByType[cat] || 0),
      backgroundColor: chartCategories.map(cat => categoryColors[cat].bg),
      borderColor: chartCategories.map(cat => categoryColors[cat].border),
      borderWidth: 2,
    }]
  };

  const bookingsByTypeChartData = {
    labels: chartCategories,
    datasets: [{
      label: 'Number of Bookings',
      data: chartCategories.map(cat => bookingsByVehicleType[cat] || 0),
      backgroundColor: chartCategories.map(cat => categoryColors[cat].bg),
      borderWidth: 0,
    }]
  };

  const revenueByTypeChartData = {
    labels: chartCategories,
    datasets: [{
      label: 'Revenue (₹)',
      data: chartCategories.map(cat => revenueByVehicleType[cat] || 0),
      backgroundColor: chartCategories.map(cat => categoryColors[cat].bgLight),
      borderColor: chartCategories.map(cat => categoryColors[cat].border),
      borderWidth: 2,
    }]
  };

  const weeklyBookingsChartData = {
    labels: last7Days.days,
    datasets: [{
      label: 'Bookings',
      data: last7Days.counts,
      borderColor: chartColors.primary,
      backgroundColor: chartColors.primaryLight,
      tension: 0.4,
      fill: true,
    }]
  };

  const weeklyRevenueChartData = {
    labels: last7Days.days,
    datasets: [{
      label: 'Revenue (₹)',
      data: last7Days.revenues,
      borderColor: chartColors.success,
      backgroundColor: chartColors.successLight,
      tension: 0.4,
      fill: true,
    }]
  };

  // Chart options
  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { padding: 20, usePointStyle: true } },
    },
    cutout: '65%',
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { grid: { display: false } }
    }
  };

  // Get current chart based on selection
  const getCurrentChart = () => {
    switch(selectedChartType) {
      case 'vehicleType':
        return <Bar data={vehicleTypeChartData} options={barOptions} />;
      case 'bookingsByType':
        return <Doughnut data={bookingsByTypeChartData} options={doughnutOptions} />;
      case 'revenueByType':
        return <Bar data={revenueByTypeChartData} options={barOptions} />;
      case 'weeklyBookings':
        return <Line data={weeklyBookingsChartData} options={lineOptions} />;
      case 'weeklyRevenue':
        return <Line data={weeklyRevenueChartData} options={lineOptions} />;
      default:
        return <Bar data={vehicleTypeChartData} options={barOptions} />;
    }
  };

  const chartTitles = {
    vehicleType: 'Vehicles by Type',
    bookingsByType: 'Bookings by Vehicle Type',
    revenueByType: 'Revenue by Vehicle Type',
    weeklyBookings: 'Weekly Bookings Trend',
    weeklyRevenue: 'Weekly Revenue Trend',
  };

  if (loading) return <Loading message="Loading admin dashboard..." />;

  return (
    <div className="admin-page">
      <div className="container">
        {/* Admin Header */}
        <div className="admin-header">
          <div className="admin-welcome">
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user?.name}! Here's what's happening with your business.</p>
          </div>
          <div className="admin-date">
            <span className="date-label">Today</span>
            <span className="date-value">{formatDate(new Date())}</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="admin-tabs">
          <button 
            className={`admin-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={`admin-tab ${activeTab === 'vehicles' ? 'active' : ''}`}
            onClick={() => setActiveTab('vehicles')}
          >
            🏍️ Vehicles
          </button>
          <button 
            className={`admin-tab ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            📋 Bookings
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            {/* Overview Cards */}
            <div className="overview-grid">
              <div className="overview-card card-primary">
                <div className="overview-icon">💰</div>
                <div className="overview-info">
                  <span className="overview-value">₹{bookingStats.revenue.toLocaleString()}</span>
                  <span className="overview-label">Total Revenue</span>
                </div>
              </div>
              <div className="overview-card card-success">
                <div className="overview-icon">📋</div>
                <div className="overview-info">
                  <span className="overview-value">{bookingStats.total}</span>
                  <span className="overview-label">Total Bookings</span>
                </div>
              </div>
              <div className="overview-card card-info">
                <div className="overview-icon">🏍️</div>
                <div className="overview-info">
                  <span className="overview-value">{vehicleStats.total}</span>
                  <span className="overview-label">Total Vehicles</span>
                </div>
              </div>
              <div className="overview-card card-warning">
                <div className="overview-icon">📅</div>
                <div className="overview-info">
                  <span className="overview-value">{bookingStats.todayBookings}</span>
                  <span className="overview-label">Today's Bookings</span>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="stats-row">
              {/* Vehicle Stats */}
              <div className="stats-card">
                <h3>Vehicle Status</h3>
                <div className="stats-items">
                  <div className="stats-item">
                    <span className="stats-dot dot-success"></span>
                    <span className="stats-name">Available</span>
                    <span className="stats-value">{vehicleStats.available}</span>
                  </div>
                  <div className="stats-item">
                    <span className="stats-dot dot-warning"></span>
                    <span className="stats-name">Booked</span>
                    <span className="stats-value">{vehicleStats.booked}</span>
                  </div>
                  <div className="stats-item">
                    <span className="stats-dot dot-danger"></span>
                    <span className="stats-name">Maintenance</span>
                    <span className="stats-value">{vehicleStats.maintenance}</span>
                  </div>
                </div>
              </div>

              {/* Booking Stats */}
              <div className="stats-card">
                <h3>Booking Status</h3>
                <div className="stats-items">
                  <div className="stats-item">
                    <span className="stats-dot dot-info"></span>
                    <span className="stats-name">Booked</span>
                    <span className="stats-value">{bookingStats.booked}</span>
                  </div>
                  <div className="stats-item">
                    <span className="stats-dot dot-warning"></span>
                    <span className="stats-name">Active</span>
                    <span className="stats-value">{bookingStats.active}</span>
                  </div>
                  <div className="stats-item">
                    <span className="stats-dot dot-success"></span>
                    <span className="stats-name">Completed</span>
                    <span className="stats-value">{bookingStats.completed}</span>
                  </div>
                  <div className="stats-item">
                    <span className="stats-dot dot-danger"></span>
                    <span className="stats-name">Cancelled</span>
                    <span className="stats-value">{bookingStats.cancelled}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Analytics Charts Section */}
            <div className="charts-section">
              <div className="charts-header">
                <h3>📈 Analytics</h3>
                <div className="chart-selector">
                  <button 
                    className={`chart-btn ${selectedChartType === 'vehicleType' ? 'active' : ''}`}
                    onClick={() => setSelectedChartType('vehicleType')}
                  >
                    🏍️ Fleet
                  </button>
                  <button 
                    className={`chart-btn ${selectedChartType === 'bookingsByType' ? 'active' : ''}`}
                    onClick={() => setSelectedChartType('bookingsByType')}
                  >
                    📊 Bookings
                  </button>
                  <button 
                    className={`chart-btn ${selectedChartType === 'revenueByType' ? 'active' : ''}`}
                    onClick={() => setSelectedChartType('revenueByType')}
                  >
                    💰 Revenue
                  </button>
                  <button 
                    className={`chart-btn ${selectedChartType === 'weeklyBookings' ? 'active' : ''}`}
                    onClick={() => setSelectedChartType('weeklyBookings')}
                  >
                    📅 Weekly
                  </button>
                  <button 
                    className={`chart-btn ${selectedChartType === 'weeklyRevenue' ? 'active' : ''}`}
                    onClick={() => setSelectedChartType('weeklyRevenue')}
                  >
                    📈 Trend
                  </button>
                </div>
              </div>
              <div className="chart-container">
                <h4 className="chart-title">{chartTitles[selectedChartType]}</h4>
                <div className="chart-wrapper">
                  {getCurrentChart()}
                </div>
              </div>
              
              {/* Vehicle Type Breakdown */}
              <div className="type-breakdown">
                <h4>Vehicle Type Summary</h4>
                <div className="type-cards">
                  {['Bike', 'Scooty', 'Cruiser', 'Other'].map((type) => (
                    <div key={type} className={`type-card type-${type.toLowerCase()}`}>
                      <span className="type-icon">
                        {type === 'Scooty' ? '🛵' : type === 'Bike' ? '🏍️' : type === 'Cruiser' ? '🚀' : '🔧'}
                      </span>
                      <div className="type-info">
                        <span className="type-name">{type}</span>
                        <span className="type-count">{vehiclesByType[type] || 0} vehicle{(vehiclesByType[type] || 0) !== 1 ? 's' : ''}</span>
                        <span className="type-bookings">
                          {bookingsByVehicleType[type] || 0} booking{(bookingsByVehicleType[type] || 0) !== 1 ? 's' : ''}
                        </span>
                        <span className="type-revenue">
                          ₹{(revenueByVehicleType[type] || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Bookings */}
            <div className="recent-section">
              <div className="section-header-row">
                <h3>Recent Bookings</h3>
                <button className="btn btn-sm btn-outline" onClick={() => setActiveTab('bookings')}>
                  View All
                </button>
              </div>
              
              {recentBookings.length === 0 ? (
                <div className="no-data">No bookings yet</div>
              ) : (
                <div className="recent-table-container">
                  <table className="recent-table">
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Vehicle</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.map(booking => (
                        <tr key={booking._id}>
                          <td>{booking.userId?.name}</td>
                          <td>{booking.vehicleId?.brand} {booking.vehicleId?.model}</td>
                          <td>₹{booking.totalPrice}</td>
                          <td>
                            <span className={`badge ${getStatusBadge(booking.bookingStatus)}`}>
                              {booking.bookingStatus}
                            </span>
                          </td>
                          <td>{formatDate(booking.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <div className="actions-grid">
                <button className="action-btn" onClick={() => { setActiveTab('vehicles'); setShowVehicleForm(true); }}>
                  <span className="action-icon">➕</span>
                  <span>Add Vehicle</span>
                </button>
                <button className="action-btn" onClick={() => setActiveTab('vehicles')}>
                  <span className="action-icon">🏍️</span>
                  <span>Manage Vehicles</span>
                </button>
                <button className="action-btn" onClick={() => setActiveTab('bookings')}>
                  <span className="action-icon">📋</span>
                  <span>View Bookings</span>
                </button>
                <button className="action-btn" onClick={fetchAllData}>
                  <span className="action-icon">🔄</span>
                  <span>Refresh Data</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Vehicles Tab */}
        {activeTab === 'vehicles' && (
          <div className="admin-section">
            {/* Stats */}
            <div className="admin-stats">
              <div className="admin-stat">
                <span className="stat-number">{vehicleStats.total}</span>
                <span className="stat-text">Total</span>
              </div>
              <div className="admin-stat">
                <span className="stat-number text-success">{vehicleStats.available}</span>
                <span className="stat-text">Available</span>
              </div>
              <div className="admin-stat">
                <span className="stat-number text-warning">{vehicleStats.booked}</span>
                <span className="stat-text">Booked</span>
              </div>
              <div className="admin-stat">
                <span className="stat-number text-danger">{vehicleStats.maintenance}</span>
                <span className="stat-text">Maintenance</span>
              </div>
            </div>

            {/* Add Vehicle Button */}
            <div className="section-actions">
              <button 
                className="btn btn-primary"
                onClick={() => setShowVehicleForm(true)}
              >
                + Add Vehicle
              </button>
            </div>

            {/* Vehicle Form Modal */}
            {showVehicleForm && (
              <div className="modal-overlay">
                <div className="modal">
                  <div className="modal-header">
                    <h2>{editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
                    <button className="modal-close" onClick={resetVehicleForm}>×</button>
                  </div>

                  {formError && <div className="alert alert-error">{formError}</div>}

                  <form onSubmit={handleVehicleSubmit} className="modal-form">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Vehicle Number</label>
                        <input
                          type="text"
                          name="vehicleNumber"
                          value={vehicleForm.vehicleNumber}
                          onChange={handleVehicleFormChange}
                          className="form-input"
                          placeholder="TN01AB1234"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Status</label>
                        <select
                          name="status"
                          value={vehicleForm.status}
                          onChange={handleVehicleFormChange}
                          className="form-select"
                        >
                          <option value="Available">Available</option>
                          <option value="Booked">Booked</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Brand</label>
                        <input
                          type="text"
                          name="brand"
                          value={vehicleForm.brand}
                          onChange={handleVehicleFormChange}
                          className="form-input"
                          placeholder="Honda"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Model</label>
                        <input
                          type="text"
                          name="model"
                          value={vehicleForm.model}
                          onChange={handleVehicleFormChange}
                          className="form-input"
                          placeholder="Activa 6G"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Price Per Hour (₹)</label>
                        <input
                          type="number"
                          name="pricePerHour"
                          value={vehicleForm.pricePerHour}
                          onChange={handleVehicleFormChange}
                          className="form-input"
                          placeholder="50"
                          min="0"
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Image URL</label>
                        <input
                          type="text"
                          name="image"
                          value={vehicleForm.image}
                          onChange={handleVehicleFormChange}
                          className="form-input"
                          placeholder="/images/bike.png"
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea
                        name="description"
                        value={vehicleForm.description}
                        onChange={handleVehicleFormChange}
                        className="form-input"
                        rows="3"
                        placeholder="Vehicle description..."
                      />
                    </div>

                    <div className="modal-actions">
                      <button type="button" className="btn btn-outline" onClick={resetVehicleForm}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? 'Saving...' : (editingVehicle ? 'Update' : 'Add Vehicle')}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Vehicles Table */}
            {loading ? (
              <Loading message="Loading vehicles..." />
            ) : error ? (
              <div className="alert alert-error">{error}</div>
            ) : (
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Number</th>
                      <th>Price/Hr</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicles.map(vehicle => (
                      <tr key={vehicle._id}>
                        <td>
                          <div className="table-vehicle">
                            <strong>{vehicle.brand} {vehicle.model}</strong>
                          </div>
                        </td>
                        <td>{vehicle.vehicleNumber}</td>
                        <td>₹{vehicle.pricePerHour}</td>
                        <td>
                          <span className={`badge ${getStatusBadge(vehicle.status)}`}>
                            {vehicle.status}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button 
                              className="btn btn-sm btn-outline"
                              onClick={() => handleEditVehicle(vehicle)}
                            >
                              Edit
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDeleteVehicle(vehicle._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <div className="admin-section">
            {/* Stats */}
            <div className="admin-stats">
              <div className="admin-stat">
                <span className="stat-number">{bookingStats.total}</span>
                <span className="stat-text">Total</span>
              </div>
              <div className="admin-stat">
                <span className="stat-number text-warning">{bookingStats.active}</span>
                <span className="stat-text">Active</span>
              </div>
              <div className="admin-stat">
                <span className="stat-number text-success">{bookingStats.completed}</span>
                <span className="stat-text">Completed</span>
              </div>
              <div className="admin-stat">
                <span className="stat-number text-primary">₹{bookingStats.revenue}</span>
                <span className="stat-text">Revenue</span>
              </div>
            </div>

            {/* Bookings Table */}
            {loading ? (
              <Loading message="Loading bookings..." />
            ) : error ? (
              <div className="alert alert-error">{error}</div>
            ) : bookings.length === 0 ? (
              <div className="no-data">No bookings found</div>
            ) : (
              <div className="table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Vehicle</th>
                      <th>Duration</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(booking => (
                      <tr key={booking._id}>
                        <td>
                          <div className="customer-info">
                            <strong>{booking.userId?.name}</strong>
                            <small>{booking.userId?.email}</small>
                          </div>
                        </td>
                        <td>
                          <div className="table-vehicle">
                            <strong>{booking.vehicleId?.brand} {booking.vehicleId?.model}</strong>
                            <small>{booking.vehicleId?.vehicleNumber}</small>
                          </div>
                        </td>
                        <td>
                          <div className="duration-info">
                            <small>{formatDateTime(booking.startDateTime)}</small>
                            <small>to</small>
                            <small>{formatDateTime(booking.endDateTime)}</small>
                          </div>
                        </td>
                        <td>₹{booking.totalPrice}</td>
                        <td>
                          <span className={`badge ${getStatusBadge(booking.bookingStatus)}`}>
                            {booking.bookingStatus}
                          </span>
                        </td>
                        <td>
                          {booking.bookingStatus !== 'Cancelled' && booking.bookingStatus !== 'Completed' && (
                            <select
                              value={booking.bookingStatus}
                              onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                              className="form-select status-select"
                            >
                              <option value="Booked">Booked</option>
                              <option value="Active">Active</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
