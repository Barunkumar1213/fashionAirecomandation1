const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Recommendation = require('../models/Recommendation');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Please select a valid gender'),
  body('age').optional().isInt({ min: 13, max: 100 }).withMessage('Age must be between 13 and 100'),
  body('bodyType').optional().isIn(['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall']),
  body('skinTone').optional().isIn(['fair', 'light', 'medium', 'olive', 'dark', 'deep']),
  body('stylePreferences').optional().isArray()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, gender, age, bodyType, skinTone, stylePreferences } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (gender) updateData['profile.gender'] = gender;
    if (age) updateData['profile.age'] = age;
    if (bodyType) updateData['profile.bodyType'] = bodyType;
    if (skinTone) updateData['profile.skinTone'] = skinTone;
    if (stylePreferences) updateData['profile.stylePreferences'] = stylePreferences;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: 'ai-fashion-board/avatars',
          transformation: [
            { width: 300, height: 300, crop: 'fill' },
            { quality: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    // Update user avatar
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { 'profile.avatar': result.secure_url } },
      { new: true }
    ).select('-password');

    res.json({
      message: 'Avatar uploaded successfully',
      avatarUrl: result.secure_url,
      user
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/saved-outfits
// @desc    Get user's saved outfits
// @access  Private
router.get('/saved-outfits', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.user.id)
      .populate({
        path: 'savedOutfits',
        options: {
          sort: { createdAt: -1 },
          skip,
          limit
        }
      });

    const total = user.savedOutfits.length;

    res.json({
      outfits: user.savedOutfits,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/users/save-outfit/:recommendationId
// @desc    Save an outfit to user's favorites
// @access  Private
router.post('/save-outfit/:recommendationId', auth, async (req, res) => {
  try {
    const recommendation = await Recommendation.findById(req.params.recommendationId);
    
    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }

    const user = await User.findById(req.user.id);
    
    if (user.savedOutfits.includes(req.params.recommendationId)) {
      return res.status(400).json({ message: 'Outfit already saved' });
    }

    user.savedOutfits.push(req.params.recommendationId);
    await user.save();

    // Add to recommendation saves
    recommendation.saves.push({ user: req.user.id });
    await recommendation.save();

    res.json({ message: 'Outfit saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/users/save-outfit/:recommendationId
// @desc    Remove outfit from user's favorites
// @access  Private
router.delete('/save-outfit/:recommendationId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    user.savedOutfits = user.savedOutfits.filter(
      id => id.toString() !== req.params.recommendationId
    );
    await user.save();

    // Remove from recommendation saves
    await Recommendation.findByIdAndUpdate(
      req.params.recommendationId,
      { $pull: { saves: { user: req.user.id } } }
    );

    res.json({ message: 'Outfit removed from favorites' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const totalRecommendations = await Recommendation.countDocuments({ user: req.user.id });
    const publicRecommendations = await Recommendation.countDocuments({ 
      user: req.user.id, 
      isPublic: true 
    });

    res.json({
      subscription: user.subscription,
      usage: user.usage,
      totalRecommendations,
      publicRecommendations,
      savedOutfits: user.savedOutfits.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
