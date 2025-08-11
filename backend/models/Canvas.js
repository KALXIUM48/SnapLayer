const mongoose = require('mongoose');

const canvasSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  wall: {
    url: String,
    label: String
  },
  frames: [{
    id: String,
    url: String,
    label: String,
    x: Number,
    y: Number,
    width: Number,
    height: Number
  }],
  images: [{
    id: String,
    url: String,
    label: String,
    x: Number,
    y: Number,
    width: Number,
    height: Number
  }],
  uploadedFiles: [{
    originalName: String,
    filename: String,
    url: String,
    type: String // 'wall', 'frame', 'image'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
canvasSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Canvas', canvasSchema); 