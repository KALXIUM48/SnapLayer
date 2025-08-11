const express = require('express');
const multer = require('multer');
const path = require('path');
const Canvas = require('../models/Canvas');
const auth = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Save canvas (protected route)
router.post('/save', auth, async (req, res) => {
  try {
    const { name, wall, frames, images, uploadedFiles } = req.body;
    
    const canvas = new Canvas({
      userId: req.user._id,
      name,
      wall,
      frames: frames || [],
      images: images || [],
      uploadedFiles: uploadedFiles || []
    });

    await canvas.save();

    res.status(201).json({
      message: 'Canvas saved successfully',
      canvas
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all canvases for user (protected route)
router.get('/all', auth, async (req, res) => {
  try {
    const canvases = await Canvas.find({ userId: req.user._id })
      .sort({ updatedAt: -1 });

    res.json({ canvases });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get specific canvas by ID (protected route)
router.get('/:id', auth, async (req, res) => {
  try {
    const canvas = await Canvas.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!canvas) {
      return res.status(404).json({ message: 'Canvas not found' });
    }

    res.json({ canvas });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update canvas (protected route)
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, wall, frames, images, uploadedFiles } = req.body;
    
    const canvas = await Canvas.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { name, wall, frames, images, uploadedFiles },
      { new: true, runValidators: true }
    );

    if (!canvas) {
      return res.status(404).json({ message: 'Canvas not found' });
    }

    res.json({
      message: 'Canvas updated successfully',
      canvas
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete canvas (protected route)
router.delete('/:id', auth, async (req, res) => {
  try {
    const canvas = await Canvas.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!canvas) {
      return res.status(404).json({ message: 'Canvas not found' });
    }

    res.json({ message: 'Canvas deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Upload image file (protected route)
router.post('/upload', auth, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    
    res.json({
      message: 'File uploaded successfully',
      url: imageUrl,
      filename: req.file.filename,
      originalName: req.file.originalname
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router; 