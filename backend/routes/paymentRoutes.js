const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  processPayment,
  getPaymentByBooking,
  getAllPayments,
  getMyPayments,
  refundPayment,
  getPaymentStats,
  createRazorpayOrder,
  verifyRazorpayPayment
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

// Validation middleware
const paymentValidation = [
  body('bookingId').notEmpty().withMessage('Booking ID is required'),
  body('paymentMethod')
    .isIn(['UPI', 'Card', 'NetBanking', 'Wallet', 'Cash', 'Razorpay'])
    .withMessage('Invalid payment method')
];

// All routes require authentication
router.use(protect);

// Razorpay routes
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyRazorpayPayment);

// User routes
router.post('/process', paymentValidation, processPayment);
router.get('/my', getMyPayments);
router.get('/booking/:bookingId', getPaymentByBooking);

// Admin routes
router.get('/', authorize('admin'), getAllPayments);
router.get('/stats', authorize('admin'), getPaymentStats);
router.post('/:id/refund', authorize('admin'), refundPayment);

module.exports = router;
