const express = require('express');
const { body, validationResult } = require('express-validator');
const Car = require('../models/Car');
const City = require('../models/City');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Get cars by city 
router.get('/city/:cityId', async (req, res) => {
  try {
    const { cityId } = req.params;
    const { status } = req.query;

    // Build query
    let query = { city_id: cityId };
    if (status) {
      query.status = status;
    }

    const cars = await Car.find(query)
      .populate('city_id', 'name')
      .sort({ brand: 1, model: 1 });

    res.json({ cars });
  } catch (error) {
    console.error('Get cars by city error:', error);
    res.status(500).json({ message: 'Server error fetching cars' });
  }
});

// Get all cars (admin only)
router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { city_id, status } = req.query;

    // Build query
    let query = {};
    if (city_id) query.city_id = city_id;
    if (status) query.status = status;

    const cars = await Car.find(query)
      .populate('city_id', 'name')
      .sort({ brand: 1, model: 1 });

    res.json({ cars });
  } catch (error) {
    console.error('Get all cars error:', error);
    res.status(500).json({ message: 'Server error fetching cars' });
  }
});

// Get single car
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id).populate('city_id', 'name');
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }
    res.json({ car });
  } catch (error) {
    console.error('Get car error:', error);
    res.status(500).json({ message: 'Server error fetching car' });
  }
});

// Add new car (admin only)
router.post('/', verifyToken, isAdmin, [
  body('model').trim().isLength({ min: 1 }).withMessage('Car model is required'),
  body('brand').trim().isLength({ min: 1 }).withMessage('Car brand is required'),
  body('price_per_day').isNumeric().isFloat({ min: 0 }).withMessage('Price per day must be a positive number'),
  body('city_id').isMongoId().withMessage('Valid city ID is required'),
  body('status').optional().isIn(['available', 'unavailable']).withMessage('Status must be available or unavailable'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { model, brand, price_per_day, city_id, status = 'available' } = req.body;

    // Verify city exists
    const city = await City.findById(city_id);
    if (!city) {
      return res.status(400).json({ message: 'City not found' });
    }

    const car = new Car({
      model,
      brand,
      price_per_day,
      city_id,
      status
    });

    await car.save();
    await car.populate('city_id', 'name');

    res.status(201).json({
      message: 'Car created successfully',
      car
    });
  } catch (error) {
    console.error('Create car error:', error);
    res.status(500).json({ message: 'Server error creating car' });
  }
});

// Update car (admin only)
router.put('/:id', verifyToken, isAdmin, [
  body('model').optional().trim().isLength({ min: 1 }).withMessage('Car model cannot be empty'),
  body('brand').optional().trim().isLength({ min: 1 }).withMessage('Car brand cannot be empty'),
  body('price_per_day').optional().isNumeric().isFloat({ min: 0 }).withMessage('Price per day must be a positive number'),
  body('city_id').optional().isMongoId().withMessage('Valid city ID is required'),
  body('status').optional().isIn(['available', 'unavailable']).withMessage('Status must be available or unavailable'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const carId = req.params.id;
    const updateData = req.body;

    // If city_id is being updated, verify it exists
    if (updateData.city_id) {
      const city = await City.findById(updateData.city_id);
      if (!city) {
        return res.status(400).json({ message: 'City not found' });
      }
    }

    const car = await Car.findByIdAndUpdate(
      carId,
      updateData,
      { new: true, runValidators: true }
    ).populate('city_id', 'name');

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json({
      message: 'Car updated successfully',
      car
    });
  } catch (error) {
    console.error('Update car error:', error);
    res.status(500).json({ message: 'Server error updating car' });
  }
});

// Delete car (admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const carId = req.params.id;

    // Check if car has active bookings
    const Booking = require('../models/Booking');
    const activeBookings = await Booking.countDocuments({ 
      car_id: carId, 
      status: 'active',
      end_date: { $gte: new Date() }
    });

    if (activeBookings > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete car. There are active bookings for this car.' 
      });
    }

    const car = await Car.findByIdAndDelete(carId);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    console.error('Delete car error:', error);
    res.status(500).json({ message: 'Server error deleting car' });
  }
});

module.exports = router;