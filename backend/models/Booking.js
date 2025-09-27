const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  car_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: true
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },
  total_price: {
    type: Number,
    required: true,
    min: 0
  },
  city_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'City',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes for performance
bookingSchema.index({ car_id: 1 });
bookingSchema.index({ customer_id: 1 });
bookingSchema.index({ city_id: 1 });
bookingSchema.index({ start_date: 1, end_date: 1 });

// Validation to ensure end_date is after start_date
bookingSchema.pre('save', function(next) {
  if (this.end_date <= this.start_date) {
    next(new Error('End date must be after start date'));
  } else {
    next();
  }
});

module.exports = mongoose.model('Booking', bookingSchema);