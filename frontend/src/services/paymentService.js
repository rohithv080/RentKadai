import api from './api';

// Create Razorpay order
export const createRazorpayOrder = async (bookingId) => {
  const response = await api.post('/payments/create-order', { bookingId });
  return response.data;
};

// Verify Razorpay payment
export const verifyRazorpayPayment = async (paymentData) => {
  const response = await api.post('/payments/verify', paymentData);
  return response.data;
};

// Process payment for a booking (legacy)
export const processPayment = async (bookingId, paymentMethod, paymentDetails = {}) => {
  const response = await api.post('/payments/process', {
    bookingId,
    paymentMethod,
    paymentDetails
  });
  return response.data;
};

// Get payment by booking ID
export const getPaymentByBooking = async (bookingId) => {
  const response = await api.get(`/payments/booking/${bookingId}`);
  return response.data;
};

// Get user's payments
export const getMyPayments = async () => {
  const response = await api.get('/payments/my');
  return response.data;
};

// Admin: Get all payments
export const getAllPayments = async () => {
  const response = await api.get('/payments');
  return response.data;
};

// Admin: Get payment statistics
export const getPaymentStats = async () => {
  const response = await api.get('/payments/stats');
  return response.data;
};

// Admin: Refund payment
export const refundPayment = async (paymentId) => {
  const response = await api.post(`/payments/${paymentId}/refund`);
  return response.data;
};
