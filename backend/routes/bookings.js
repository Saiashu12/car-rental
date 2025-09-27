const express = require('express');
const { body, validationResult } = require('express-validator');
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { verifyToken, isAdmin, isCustomer } = require('../middleware/auth');

const router = express.Router();

// Get customer's bookings
router.get('/my-bookings', verifyToken, isCustomer, async (req, res) => {
  try {
    const bookings = await Booking.find({ customer_id: req.user._id })
      .populate('car_id', 'model brand price_per_day')
      .populate('city_id', 'name')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    console.error('Get customer bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
});

// Get all bookings (admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { city_id, status } = req.query;

    // Build query
    let query = {};
    if (city_id) query.city_id = city_id;
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('car_id', 'model brand price_per_day')
      .populate('customer_id', 'name email')
      .populate('city_id', 'name')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
});

// Create new booking (customer only)
router.post('/', verifyToken, isCustomer, [
  body('car_id').isMongoId().withMessage('Valid car ID is required'),
  body('start_date').isISO8601().withMessage('Valid start date is required'),
  body('end_date').isISO8601().withMessage('Valid end date is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { car_id, start_date, end_date } = req.body;
    const customer_id = req.user._id;

    // Validate dates
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }

    if (endDate <= startDate) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Check if car exists and is available
    const car = await Car.findById(car_id).populate('city_id');
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (car.status !== 'available') {
      return res.status(400).json({ message: 'Car is not available for booking' });
    }

    // Check for overlapping bookings
    const overlappingBookings = await Booking.find({
      car_id,
      status: 'active',
      $or: [
        {
          start_date: { $lte: endDate },
          end_date: { $gte: startDate }
        }
      ]
    });

    if (overlappingBookings.length > 0) {
      return res.status(400).json({ 
        message: 'Car is already booked for the selected dates' 
      });
    }

    // Calculate total price
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const total_price = car.price_per_day * days;

    // Create booking
    const booking = new Booking({
      car_id,
      customer_id,
      start_date: startDate,
      end_date: endDate,
      total_price,
      city_id: car.city_id._id
    });

    await booking.save();
    await booking.populate([
      { path: 'car_id', select: 'model brand price_per_day' },
      { path: 'city_id', select: 'name' }
    ]);

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error creating booking' });
  }
});

// Update booking status (admin only)
router.put('/:id/status', verifyToken, isAdmin, [
  body('status').isIn(['active', 'completed', 'cancelled']).withMessage('Status must be active, completed, or cancelled'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const bookingId = req.params.id;
    const { status } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status },
      { new: true, runValidators: true }
    ).populate([
      { path: 'car_id', select: 'model brand price_per_day' },
      { path: 'customer_id', select: 'name email' },
      { path: 'city_id', select: 'name' }
    ]);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.json({
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error updating booking status' });
  }
});

// Cancel booking (customer can cancel their own booking)
router.put('/:id/cancel', verifyToken, async (req, res) => {
  try {
    const bookingId = req.params.id;
    
    // Find booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking (customers) or is admin
    if (req.user.role === 'customer' && booking.customer_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only cancel your own bookings.' });
    }

    // Check if booking can be cancelled (not already completed or cancelled)
    if (booking.status !== 'active') {
      return res.status(400).json({ message: 'Only active bookings can be cancelled' });
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save();
    
    await booking.populate([
      { path: 'car_id', select: 'model brand price_per_day' },
      { path: 'city_id', select: 'name' }
    ]);

    res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error cancelling booking' });
  }
});

// Get booking details
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const bookingId = req.params.id;
    
    const booking = await Booking.findById(bookingId)
      .populate('car_id', 'model brand price_per_day')
      .populate('customer_id', 'name email')
      .populate('city_id', 'name');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking (customers) or is admin
    if (req.user.role === 'customer' && booking.customer_id._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error fetching booking' });
  }
});

module.exports = router;