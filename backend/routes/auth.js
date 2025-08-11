const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const bcrypt = require('bcryptjs');

const router = express.Router();

// Helper function to check MongoDB connection
const checkMongoConnection = () => {
  const mongoose = require('mongoose');
  return mongoose.connection.readyState === 1;
};

// Register new user
router.post('/register', async (req, res) => {
  try {
    // Check MongoDB connection
    if (!checkMongoConnection()) {
      return res.status(503).json({ 
        message: 'Database connection unavailable',
        details: { general: 'Please try again later. The database is currently unavailable.' }
      });
    }

    const { email, password, name } = req.body;

    // Validate required fields
    if (!email || !password || !name) {
      return res.status(400).json({ 
        message: 'All fields are required',
        details: {
          email: !email ? 'Email is required' : null,
          password: !password ? 'Password is required' : null,
          name: !name ? 'Name is required' : null
        }
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        message: 'Invalid email format',
        details: { email: 'Please enter a valid email address' }
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ 
        message: 'Password too short',
        details: { password: 'Password must be at least 6 characters long' }
      });
    }

    // Validate name length
    if (name.trim().length < 2) {
      return res.status(400).json({ 
        message: 'Name too short',
        details: { name: 'Name must be at least 2 characters long' }
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User already exists',
        details: { email: 'An account with this email already exists' }
      });
    }

    // Create new user
    const user = new User({
      email: email.toLowerCase(),
      password,
      name: name.trim()
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'User already exists',
        details: { email: 'An account with this email already exists' }
      });
    }
    res.status(500).json({ 
      message: 'Server error during registration',
      details: { general: 'Please try again later' }
    });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    // Check MongoDB connection
    if (!checkMongoConnection()) {
      return res.status(503).json({ 
        message: 'Database connection unavailable',
        details: { general: 'Please try again later. The database is currently unavailable.' }
      });
    }

    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Email and password are required',
        details: {
          email: !email ? 'Email is required' : null,
          password: !password ? 'Password is required' : null
        }
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        message: 'Invalid email format',
        details: { email: 'Please enter a valid email address' }
      });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(400).json({ 
        message: 'Invalid credentials',
        details: { email: 'No account found with this email address' }
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ 
        message: 'Invalid credentials',
        details: { password: 'Incorrect password' }
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Server error during login',
      details: { general: 'Please try again later' }
    });
  }
});

// Get user profile (protected route)
router.get('/profile', auth, async (req, res) => {
  try {
    // Check MongoDB connection
    if (!checkMongoConnection()) {
      return res.status(503).json({ 
        message: 'Database connection unavailable',
        details: { general: 'Please try again later. The database is currently unavailable.' }
      });
    }

    res.json({
      user: {
        id: req.user._id,
        email: req.user.email,
        name: req.user.name,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching profile',
      details: { general: 'Please try again later' }
    });
  }
});

// Update profile (name, email, userType, avatar)
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, email, gender, avatarUrl } = req.body;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    if (name && name.trim().length < 2) {
      return res.status(400).json({ message: 'Name too short' });
    }

    if (email) req.user.email = email.toLowerCase();
    if (name) req.user.name = name.trim();
    if (gender) req.user.gender = gender;
    if (avatarUrl) req.user.avatarUrl = avatarUrl;
    await req.user.save();

    res.json({
      message: 'Profile updated',
      user: {
        id: req.user._id,
        email: req.user.email,
        name: req.user.name,
        gender: req.user.gender || 'other',
        avatarUrl: req.user.avatarUrl || null,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

// Update password
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password required' });
    }
    const matches = await req.user.comparePassword(currentPassword);
    if (!matches) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }
    req.user.password = newPassword;
    await req.user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating password' });
  }
});

module.exports = router; 