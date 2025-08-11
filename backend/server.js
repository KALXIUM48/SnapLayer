const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: './config.env' });

const authRoutes = require('./routes/auth');
const canvasRoutes = require('./routes/canvas');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Start server first, then try MongoDB connection
const PORT = process.env.PORT || 5000;

// Start the server immediately
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Health check available at: http://localhost:${PORT}/api/health`);
  console.log(`🔗 API endpoints available at: http://localhost:${PORT}/api/`);
  
  // Try to connect to MongoDB after server is started
  console.log('\nAttempting to connect to MongoDB...');
  mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then(() => {
    console.log('✅ Connected to MongoDB successfully');
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('\n🔧 To fix this issue:');
    console.log('1. Go to MongoDB Atlas: https://cloud.mongodb.com');
    console.log('2. Navigate to your cluster');
    console.log('3. Click "Network Access" in the left sidebar');
    console.log('4. Click "Add IP Address"');
    console.log('5. Click "Allow Access from Anywhere" (for development) or add your current IP');
    console.log('6. Click "Confirm"');
    console.log('\nAlternatively, you can use a local MongoDB or update the MONGODB_URI in config.env');
    console.log('\n⚠️  Server is running but database operations will fail until MongoDB is connected.');
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/canvas', canvasRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ 
    message: 'SnapLayer Backend is running!',
    timestamp: new Date().toISOString(),
    status: 'healthy',
    mongodb: mongoStatus
  });
});

// Test route for debugging
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend server is working!',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
}); 