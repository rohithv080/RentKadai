import api from './api';

// Create booking
export const createBooking = async (bookingData) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

// Get user's bookings
export const getMyBookings = async () => {
  const response = await api.get('/bookings/my');
  return response.data;
};

// Get single booking
export const getBooking = async (id) => {
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

// Get single booking by ID (alias for Payment page)
export const getBookingById = async (id) => {
  const response = await api.get(`/bookings/${id}`);
  return response.data;
};

// Cancel booking
export const cancelBooking = async (id) => {
  const response = await api.put(`/bookings/${id}/cancel`);
  return response.data;
};

// Get all bookings (Admin)
export const getAllBookings = async (filters = {}) => {
  const params = new URLSearchParams(filters).toString();
  const response = await api.get(`/bookings${params ? `?${params}` : ''}`);
  return response.data;
};

// Update booking status (Admin)
export const updateBookingStatus = async (id, bookingStatus) => {
  const response = await api.put(`/bookings/${id}/status`, { bookingStatus });
  return response.data;
};

// Calculate price
export const calculatePrice = async (vehicleId, startDateTime, endDateTime) => {
  const response = await api.post('/bookings/calculate-price', {
    vehicleId,
    startDateTime,
    endDateTime
  });
  return response.data;
};
