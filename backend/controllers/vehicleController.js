const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { validationResult } = require('express-validator');

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Public
exports.getVehicles = async (req, res, next) => {
  try {
    const { status, brand, minPrice, maxPrice } = req.query;
    
    // Build query
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (brand) {
      query.brand = { $regex: brand, $options: 'i' };
    }
    
    if (minPrice || maxPrice) {
      query.pricePerHour = {};
      if (minPrice) query.pricePerHour.$gte = Number(minPrice);
      if (maxPrice) query.pricePerHour.$lte = Number(maxPrice);
    }

    const vehicles = await Vehicle.find(query).sort({ createdAt: -1 });

    // Update vehicle statuses based on actual bookings
    const vehiclesWithUpdatedStatus = await Promise.all(
      vehicles.map(async (vehicle) => {
        const vehicleObj = vehicle.toObject();
        
        // Only check if vehicle is marked as 'Booked'
        if (vehicleObj.status === 'Booked') {
          // Check if there's actually an active/booked booking
          const activeBooking = await Booking.findOne({
            vehicleId: vehicle._id,
            bookingStatus: { $in: ['Booked', 'Active'] }
          });
          
          // If no active booking, mark as available
          if (!activeBooking) {
            vehicleObj.status = 'Available';
            // Also update in database for consistency
            await Vehicle.findByIdAndUpdate(vehicle._id, { status: 'Available' });
          }
        }
        
        return vehicleObj;
      })
    );

    res.status(200).json({
      success: true,
      count: vehiclesWithUpdatedStatus.length,
      data: vehiclesWithUpdatedStatus
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vehicle
// @route   GET /api/vehicles/:id
// @access  Public
exports.getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    const vehicleObj = vehicle.toObject();
    
    // Check if vehicle status needs to be updated based on bookings
    if (vehicleObj.status === 'Booked') {
      const activeBooking = await Booking.findOne({
        vehicleId: vehicle._id,
        bookingStatus: { $in: ['Booked', 'Active'] }
      }).sort({ endDateTime: -1 });
      
      // If no active booking, mark as available
      if (!activeBooking) {
        vehicleObj.status = 'Available';
        // Also update in database for consistency
        await Vehicle.findByIdAndUpdate(vehicle._id, { status: 'Available' });
      } else {
        // Add the availability time info
        vehicleObj.availableFrom = activeBooking.endDateTime;
        vehicleObj.currentBookingEnd = activeBooking.endDateTime;
      }
    }

    res.status(200).json({
      success: true,
      data: vehicleObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available vehicles for date range
// @route   GET /api/vehicles/available
// @access  Public
exports.getAvailableVehicles = async (req, res, next) => {
  try {
    const { startDateTime, endDateTime } = req.query;

    if (!startDateTime || !endDateTime) {
      return res.status(400).json({
        success: false,
        message: 'Please provide start and end date/time'
      });
    }

    // Get all vehicles that are not in maintenance
    const vehicles = await Vehicle.find({ status: { $ne: 'Maintenance' } });

    // Filter out vehicles that have overlapping bookings
    const availableVehicles = [];

    for (const vehicle of vehicles) {
      const hasOverlap = await Booking.checkOverlap(
        vehicle._id,
        new Date(startDateTime),
        new Date(endDateTime)
      );

      if (!hasOverlap) {
        availableVehicles.push(vehicle);
      }
    }

    res.status(200).json({
      success: true,
      count: availableVehicles.length,
      data: availableVehicles
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create vehicle (Admin only)
// @route   POST /api/vehicles
// @access  Private/Admin
exports.createVehicle = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const vehicle = await Vehicle.create(req.body);

    res.status(201).json({
      success: true,
      data: vehicle
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle (Admin only)
// @route   PUT /api/vehicles/:id
// @access  Private/Admin
exports.updateVehicle = async (req, res, next) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: vehicle
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vehicle (Admin only)
// @route   DELETE /api/vehicles/:id
// @access  Private/Admin
exports.deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehicle not found'
      });
    }

    // Check if vehicle has active bookings
    const activeBookings = await Booking.find({
      vehicleId: req.params.id,
      bookingStatus: { $in: ['Booked', 'Active'] }
    });

    if (activeBookings.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete vehicle with active bookings'
      });
    }

    await vehicle.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Sync vehicle statuses based on bookings (Admin only)
// @route   POST /api/vehicles/sync-status
// @access  Private/Admin
exports.syncVehicleStatuses = async (req, res, next) => {
  try {
    // Get all vehicles that are marked as 'Booked'
    const bookedVehicles = await Vehicle.find({ status: 'Booked' });
    
    let updatedCount = 0;
    
    for (const vehicle of bookedVehicles) {
      // Check if there's an active or booked booking for this vehicle
      const activeBooking = await Booking.findOne({
        vehicleId: vehicle._id,
        bookingStatus: { $in: ['Booked', 'Active'] }
      });
      
      // If no active booking, mark vehicle as available
      if (!activeBooking) {
        await Vehicle.findByIdAndUpdate(vehicle._id, { status: 'Available' });
        updatedCount++;
      }
    }
    
    res.status(200).json({
      success: true,
      message: `Synced vehicle statuses. ${updatedCount} vehicles updated to Available.`
    });
  } catch (error) {
    next(error);
  }
};
