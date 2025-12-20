const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { validationResult } = require('express-validator');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// @desc    Create Razorpay order
// @route   POST /api/payments/create-order
// @access  Private
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { bookingId } = req.body;

    // Find the booking
    const booking = await Booking.findById(bookingId).populate('vehicleId');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking belongs to user
    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pay for this booking'
      });
    }

    // Check if already paid
    if (booking.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already paid'
      });
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(booking.totalPrice * 100), // Amount in paise
      currency: 'INR',
      receipt: `booking_${bookingId}`,
      notes: {
        bookingId: bookingId,
        userId: req.user.id,
        vehicleName: `${booking.vehicleId.brand} ${booking.vehicleId.model}`
      }
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        bookingId: bookingId,
        keyId: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    next(error);
  }
};

// @desc    Verify Razorpay payment
// @route   POST /api/payments/verify
// @access  Private
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      bookingId 
    } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed - Invalid signature'
      });
    }

    // Find the booking
    const booking = await Booking.findById(bookingId).populate('vehicleId');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Create payment record
    const payment = await Payment.create({
      bookingId: booking._id,
      userId: req.user.id,
      amount: booking.totalPrice,
      paymentMethod: 'Razorpay',
      paymentDetails: {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      },
      transactionId: razorpay_payment_id,
      paymentStatus: 'Success',
      paidAt: new Date()
    });

    // Update booking payment status
    booking.paymentStatus = 'Paid';
    await booking.save();

    // Update vehicle status to Booked
    await Vehicle.findByIdAndUpdate(booking.vehicleId._id, { status: 'Booked' });

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      data: {
        payment,
        booking
      }
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    next(error);
  }
};

// @desc    Process payment for a booking (legacy/mock payment)
// @route   POST /api/payments/process
// @access  Private
exports.processPayment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { bookingId, paymentMethod, paymentDetails } = req.body;

    // Find the booking
    const booking = await Booking.findById(bookingId).populate('vehicleId');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking belongs to user
    if (booking.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to pay for this booking'
      });
    }

    // Check if already paid
    if (booking.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already paid'
      });
    }

    // Generate unique transaction ID
    const transactionId = 'TXN' + Date.now() + Math.random().toString(36).substr(2, 9).toUpperCase();

    // Create payment record
    const payment = await Payment.create({
      bookingId: booking._id,
      userId: req.user.id,
      amount: booking.totalPrice,
      paymentMethod,
      paymentDetails: paymentDetails || {},
      transactionId,
      paymentStatus: 'Success', // Mock payment - always success
      paidAt: new Date()
    });

    // Update booking payment status
    booking.paymentStatus = 'Paid';
    await booking.save();

    // Update vehicle status to Booked
    await Vehicle.findByIdAndUpdate(booking.vehicleId._id, { status: 'Booked' });

    res.status(200).json({
      success: true,
      message: 'Payment successful',
      data: {
        payment,
        booking
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment by booking ID
// @route   GET /api/payments/booking/:bookingId
// @access  Private
exports.getPaymentByBooking = async (req, res, next) => {
  try {
    const payment = await Payment.findOne({ bookingId: req.params.bookingId })
      .populate('bookingId')
      .populate('userId', 'name email');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check authorization
    if (payment.userId._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments (Admin)
// @route   GET /api/payments
// @access  Private/Admin
exports.getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('bookingId')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 });

    // Calculate totals
    const totalRevenue = payments
      .filter(p => p.paymentStatus === 'Success')
      .reduce((sum, p) => sum + p.amount, 0);

    const totalRefunds = payments
      .filter(p => p.paymentStatus === 'Refunded')
      .reduce((sum, p) => sum + p.refundAmount, 0);

    res.status(200).json({
      success: true,
      count: payments.length,
      totalRevenue,
      totalRefunds,
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's payments
// @route   GET /api/payments/my
// @access  Private
exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .populate({
        path: 'bookingId',
        populate: {
          path: 'vehicleId',
          select: 'brand model vehicleNumber'
        }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Refund payment
// @route   POST /api/payments/:id/refund
// @access  Private/Admin
exports.refundPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    if (payment.paymentStatus !== 'Success') {
      return res.status(400).json({
        success: false,
        message: 'Only successful payments can be refunded'
      });
    }

    // Update payment
    payment.paymentStatus = 'Refunded';
    payment.refundedAt = new Date();
    payment.refundAmount = payment.amount;
    await payment.save();

    // Update booking
    const booking = await Booking.findById(payment.bookingId);
    if (booking) {
      booking.paymentStatus = 'Refunded';
      booking.bookingStatus = 'Cancelled';
      await booking.save();

      // Update vehicle status back to Available
      await Vehicle.findByIdAndUpdate(booking.vehicleId, { status: 'Available' });
    }

    res.status(200).json({
      success: true,
      message: 'Payment refunded successfully',
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment statistics (Admin)
// @route   GET /api/payments/stats
// @access  Private/Admin
exports.getPaymentStats = async (req, res, next) => {
  try {
    const payments = await Payment.find();

    const stats = {
      totalTransactions: payments.length,
      successfulPayments: payments.filter(p => p.paymentStatus === 'Success').length,
      failedPayments: payments.filter(p => p.paymentStatus === 'Failed').length,
      refundedPayments: payments.filter(p => p.paymentStatus === 'Refunded').length,
      totalRevenue: payments
        .filter(p => p.paymentStatus === 'Success')
        .reduce((sum, p) => sum + p.amount, 0),
      totalRefunds: payments
        .filter(p => p.paymentStatus === 'Refunded')
        .reduce((sum, p) => sum + p.refundAmount, 0),
      paymentMethods: {
        UPI: payments.filter(p => p.paymentMethod === 'UPI').length,
        Card: payments.filter(p => p.paymentMethod === 'Card').length,
        NetBanking: payments.filter(p => p.paymentMethod === 'NetBanking').length,
        Wallet: payments.filter(p => p.paymentMethod === 'Wallet').length,
        Cash: payments.filter(p => p.paymentMethod === 'Cash').length
      }
    };

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};
