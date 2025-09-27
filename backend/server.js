const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const cityRoutes = require('./routes/cities');
const carRoutes = require('./routes/cars');
const bookingRoutes = require('./routes/bookings');
const userRoutes = require('./routes/users');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jerry_car_rental', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  // Initialize default data
  initializeDefaultData();
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Initialize default cities if they don't exist
async function initializeDefaultData() {
  const City = require('./models/City');
  const User = require('./models/User');
  const bcrypt = require('bcryptjs');
  
  try {
    // Add default cities
    const cityCount = await City.countDocuments();
    if (cityCount === 0) {
      const defaultCities = [
        { name: 'New York' },
        { name: 'Los Angeles' },
        { name: 'Chicago' },
        { name: 'Houston' },
        { name: 'Phoenix' }
      ];
      await City.insertMany(defaultCities);
      console.log('Default cities created');
    }

    // Create default admin user
    const adminExists = await User.findOne({ email: 'admin@jerrycarrental.com' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const admin = new User({
        name: 'System Admin',
        email: 'admin@jerrycarrental.com',
        password: hashedPassword,
        role: 'admin',
        city_id: null
      });
      await admin.save();
      console.log('Default admin user created: admin@jerrycarrental.com / admin123');
    }
  } catch (error) {
    console.error('Error initializing default data:', error);
  }
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ message: 'Jerry Car Rental API is running!', timestamp: new Date() });
});

// Error handling middleware
app.use((error, req, res, next) => {
  const status = error.statusCode || 500;
  const message = error.message;
  const data = error.data;
  res.status(status).json({ message: message, data: data });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});