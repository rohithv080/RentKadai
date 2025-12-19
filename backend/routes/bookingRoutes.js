const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
  calculatePrice
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

// Validation rules for booking
const bookingValidation = [
  body('vehicleId').notEmpty().withMessage('Vehicle ID is required'),
  body('startDateTime')
    .notEmpty()
    .withMessage('Start date/time is required')
    .isISO8601()
    .withMessage('Invalid start date/time format'),
  body('endDateTime')
    .notEmpty()
    .withMessage('End date/time is required')
    .isISO8601()
    .withMessage('Invalid end date/time format')
];

// Public route for price calculation
router.post('/calculate-price', calculatePrice);

// Protected routes (logged in users)
router.post('/', protect, bookingValidation, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/:id', protect, getBooking);
router.put('/:id/cancel', protect, cancelBooking);

// Admin only routes
router.get('/', protect, authorize('admin'), getAllBookings);
router.put('/:id/status', protect, authorize('admin'), updateBookingStatus);

module.exports = router;
