const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  startDateTime: {
    type: Date,
    required: [true, 'Please provide start date and time']
  },
  endDateTime: {
    type: Date,
    required: [true, 'Please provide end date and time']
  },
  totalPrice: {
    type: Number,
    required: true
  },
  bookingStatus: {
    type: String,
    enum: ['Booked', 'Active', 'Completed', 'Cancelled'],
    default: 'Booked'
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Refunded'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate total price before saving
bookingSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('startDateTime') || this.isModified('endDateTime')) {
    const hours = Math.ceil(
      (new Date(this.endDateTime) - new Date(this.startDateTime)) / (1000 * 60 * 60)
    );
    
    const Vehicle = require('./Vehicle');
    const vehicle = await Vehicle.findById(this.vehicleId);
    
    if (vehicle) {
      this.totalPrice = hours * vehicle.pricePerHour;
    }
  }
  next();
});

// Static method to check for overlapping bookings
bookingSchema.statics.checkOverlap = async function(vehicleId, startDateTime, endDateTime, excludeBookingId = null) {
  const query = {
    vehicleId,
    bookingStatus: { $in: ['Booked', 'Active'] },
    paymentStatus: { $in: ['Paid', 'Pending'] }, // Only check paid or pending payment bookings
    $or: [
      {
        // New booking starts during existing booking
        startDateTime: { $lte: startDateTime },
        endDateTime: { $gt: startDateTime }
      },
      {
        // New booking ends during existing booking
        startDateTime: { $lt: endDateTime },
        endDateTime: { $gte: endDateTime }
      },
      {
        // New booking completely contains existing booking
        startDateTime: { $gte: startDateTime },
        endDateTime: { $lte: endDateTime }
      }
    ]
  };

  // Exclude current booking when updating
  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const overlappingBooking = await this.findOne(query);
  return overlappingBooking !== null;
};

module.exports = mongoose.model('Booking', bookingSchema);
