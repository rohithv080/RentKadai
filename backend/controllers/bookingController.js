const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { validationResult } = require('express-validator');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { vehicleId, startDateTime, endDateTime } = req.body;

    // Check if vehicle exists
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    // Check if vehicle is available (not in maintenance)
    if (vehicle.status === 'Maintenance') {
      return res.status(400).json({
        success: false,
        message: 'Vehicle is currently under maintenance'
      });
    }

    // Validate dates
    const start = new Date(startDateTime);
    const end = new Date(endDateTime);
    const now = new Date();

    if (start < now) {
      return res.status(400).json({
        success: false,
        message: 'Start time cannot be in the past'
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: 'End time must be after start time'
      });
    }

    // Check for overlapping bookings
    const hasOverlap = await Booking.checkOverlap(vehicleId, start, end);
    if (hasOverlap) {
      return res.status(400).json({
        success: false,
        message: 'Vehicle is not available for the selected time slot'
      });
    }

    // Calculate total price
    const hours = Math.ceil((end - start) / (1000 * 60 * 60));
    const totalPrice = hours * vehicle.pricePerHour;

    // Create booking
    const booking = await Booking.create({
      userId: req.user.id,
      vehicleId,
      startDateTime: start,
      endDateTime: end,
      totalPrice,
      bookingStatus: 'Booked',
      paymentStatus: 'Pending' // Payment will be processed separately
    });

    // Populate vehicle details for response
    await booking.populate('vehicleId', 'vehicleNumber brand model');

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings/my
// @access  Private
exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id })
      .populate('vehicleId', 'vehicleNumber brand model image pricePerHour')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('vehicleId', 'vehicleNumber brand model image pricePerHour')
      .populate('userId', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking or is admin
    if (booking.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking
    if (booking.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    if (booking.bookingStatus === 'Completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking'
      });
    }

    // Check if booking has already started (for users only, admin can cancel anytime)
    if (req.user.role !== 'admin' && new Date(booking.startDateTime) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking after start time'
      });
    }

    booking.bookingStatus = 'Cancelled';
    booking.paymentStatus = 'Refunded'; // Mock refund
    await booking.save();

    // Make vehicle available again
    await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: 'Available' });

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (Admin)
// @route   GET /api/bookings
// @access  Private/Admin
exports.getAllBookings = async (req, res, next) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    let query = {};

    if (status) {
      query.bookingStatus = status;
    }

    if (startDate && endDate) {
      query.startDateTime = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const bookings = await Booking.find(query)
      .populate('vehicleId', 'vehicleNumber brand model')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking status (Admin)
// @route   PUT /api/bookings/:id/status
// @access  Private/Admin
exports.updateBookingStatus = async (req, res, next) => {
  try {
    const { bookingStatus } = req.body;

    if (!bookingStatus) {
      return res.status(400).json({
        success: false,
        message: 'Please provide booking status'
      });
    }

    const validStatuses = ['Booked', 'Active', 'Completed', 'Cancelled'];
    if (!validStatuses.includes(bookingStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid booking status'
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    booking.bookingStatus = bookingStatus;
    
    // Update payment status for cancelled bookings
    if (bookingStatus === 'Cancelled') {
      booking.paymentStatus = 'Refunded';
    }

    await booking.save();

    // Update vehicle status based on booking status
    if (bookingStatus === 'Completed' || bookingStatus === 'Cancelled') {
      // Make vehicle available again when booking is completed or cancelled
      await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: 'Available' });
    } else if (bookingStatus === 'Active') {
      // Mark vehicle as booked when booking becomes active
      await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: 'Booked' });
    }

    await booking.populate('vehicleId', 'vehicleNumber brand model');
    await booking.populate('userId', 'name email phone');

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Calculate price for booking
// @route   POST /api/bookings/calculate-price
// @access  Public
exports.calculatePrice = async (req, res, next) => {
  try {
    const { vehicleId, startDateTime, endDateTime } = req.body;

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    const start = new Date(startDateTime);
    const end = new Date(endDateTime);
    const hours = Math.ceil((end - start) / (1000 * 60 * 60));
    const totalPrice = hours * vehicle.pricePerHour;

    res.status(200).json({
      success: true,
      data: {
        hours,
        pricePerHour: vehicle.pricePerHour,
        totalPrice
      }
    });
  } catch (error) {
    next(error);
  }
};
