const express = require('express');
const { body, validationResult } = require('express-validator');
const City = require('../models/City');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all cities (public route)
router.get('/', async (req, res) => {
  try {
    const cities = await City.find().sort({ name: 1 });
    res.json({ cities });
  } catch (error) {
    console.error('Get cities error:', error);
    res.status(500).json({ message: 'Server error fetching cities' });
  }
});

// Add new city (admin only)
router.post('/', verifyToken, isAdmin, [
  body('name').trim().isLength({ min: 2 }).withMessage('City name must be at least 2 characters long'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name } = req.body;

    // Check if city already exists
    const existingCity = await City.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingCity) {
      return res.status(400).json({ message: 'City already exists' });
    }

    const city = new City({ name });
    await city.save();

    res.status(201).json({
      message: 'City created successfully',
      city
    });
  } catch (error) {
    console.error('Create city error:', error);
    res.status(500).json({ message: 'Server error creating city' });
  }
});

// Update city (admin only)
router.put('/:id', verifyToken, isAdmin, [
  body('name').trim().isLength({ min: 2 }).withMessage('City name must be at least 2 characters long'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { name } = req.body;
    const cityId = req.params.id;

    // Check if another city with the same name exists
    const existingCity = await City.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      _id: { $ne: cityId }
    });
    if (existingCity) {
      return res.status(400).json({ message: 'Another city with this name already exists' });
    }

    const city = await City.findByIdAndUpdate(
      cityId,
      { name },
      { new: true, runValidators: true }
    );

    if (!city) {
      return res.status(404).json({ message: 'City not found' });
    }

    res.json({
      message: 'City updated successfully',
      city
    });
  } catch (error) {
    console.error('Update city error:', error);
    res.status(500).json({ message: 'Server error updating city' });
  }
});

// Delete city (admin only)
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const cityId = req.params.id;

    // Check if city has associated cars
    const Car = require('../models/Car');
    const carsCount = await Car.countDocuments({ city_id: cityId });
    if (carsCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete city. There are cars associated with this city.' 
      });
    }

    // Check if city has associated users
    const User = require('../models/User');
    const usersCount = await User.countDocuments({ city_id: cityId });
    if (usersCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete city. There are users associated with this city.' 
      });
    }

    const city = await City.findByIdAndDelete(cityId);
    if (!city) {
      return res.status(404).json({ message: 'City not found' });
    }

    res.json({ message: 'City deleted successfully' });
  } catch (error) {
    console.error('Delete city error:', error);
    res.status(500).json({ message: 'Server error deleting city' });
  }
});

module.exports = router;