const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  model: {
    type: String,
    required: true,
    trim: true
  },
  brand: {
    type: String,
    required: true,
    trim: true
  },
  price_per_day: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['available', 'unavailable'],
    default: 'available'
  },
  city_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'City',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for performance
carSchema.index({ city_id: 1 });
carSchema.index({ status: 1 });
carSchema.index({ city_id: 1, status: 1 });

module.exports = mongoose.model('Car', carSchema);