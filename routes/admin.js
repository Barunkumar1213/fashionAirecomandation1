const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Recommendation = require('../models/Recommendation');
const OutfitLibrary = require('../models/OutfitLibrary');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for outfit images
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

// Apply auth and adminAuth to all routes
router.use(auth, adminAuth);

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const premiumUsers = await User.countDocuments({ 'subscription.type': 'premium' });
    const totalRecommendations = await Recommendation.countDocuments();
    const pendingApprovals = await Recommendation.countDocuments({ 
      isPublic: true, 
      isApproved: false 
    });
    const totalOutfits = await OutfitLibrary.countDocuments();

    // Recent activity
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email createdAt subscription.type');

    const recentRecommendations = await Recommendation.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Usage statistics
    const usageStats = await Recommendation.aggregate([
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.date": -1 } },
      { $limit: 7 }
    ]);

    res.json({
      stats: {
        totalUsers,
        premiumUsers,
        totalRecommendations,
        pendingApprovals,
        totalOutfits
      },
      recentActivity: {
        users: recentUsers,
        recommendations: recentRecommendations
      },
      usageStats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users with pagination
// @access  Private (Admin only)
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.subscription) {
      filter['subscription.type'] = req.query.subscription;
    }
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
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

// @route   PUT /api/admin/users/:id/status
// @desc    Update user status (activate/deactivate)
// @access  Private (Admin only)
router.put('/users/:id/status', async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: `User ${isActive ? 'activated' : 'deactivated'} successfully`, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/recommendations/pending
// @desc    Get pending recommendations for approval
// @access  Private (Admin only)
router.get('/recommendations/pending', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const recommendations = await Recommendation.find({
      isPublic: true,
      isApproved: false
    })
    .populate('user', 'name email profile.avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const total = await Recommendation.countDocuments({
      isPublic: true,
      isApproved: false
    });

    res.json({
      recommendations,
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

// @route   PUT /api/admin/recommendations/:id/approve
// @desc    Approve or reject a recommendation
// @access  Private (Admin only)
router.put('/recommendations/:id/approve', async (req, res) => {
  try {
    const { approved, reason } = req.body;
    
    const recommendation = await Recommendation.findByIdAndUpdate(
      req.params.id,
      { 
        isApproved: approved,
        ...(reason && { rejectionReason: reason })
      },
      { new: true }
    ).populate('user', 'name email');

    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }

    res.json({ 
      message: `Recommendation ${approved ? 'approved' : 'rejected'} successfully`, 
      recommendation 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/outfit-library
// @desc    Get outfit library items
// @access  Private (Admin only)
router.get('/outfit-library', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }

    const outfits = await OutfitLibrary.find(filter)
      .populate('addedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await OutfitLibrary.countDocuments(filter);

    res.json({
      outfits,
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

// @route   POST /api/admin/outfit-library
// @desc    Add new outfit to library
// @access  Private (Admin only)
router.post('/outfit-library', upload.single('image'), [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('category').isIn(['top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessories', 'bag', 'complete-outfit']),
  body('occasion').isArray().withMessage('Occasion must be an array'),
  body('style').isArray().withMessage('Style must be an array'),
  body('gender').isArray().withMessage('Gender must be an array')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    // Upload image to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          folder: 'ai-fashion-board/outfit-library',
          transformation: [
            { width: 800, height: 1200, crop: 'limit' },
            { quality: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(req.file.buffer);
    });

    const {
      title,
      description,
      category,
      occasion,
      style,
      gender,
      bodyType,
      skinTone,
      colors,
      brands,
      tags,
      season,
      price
    } = req.body;

    const outfit = new OutfitLibrary({
      title,
      description,
      imageUrl: result.secure_url,
      category,
      occasion: JSON.parse(occasion),
      style: JSON.parse(style),
      gender: JSON.parse(gender),
      bodyType: bodyType ? JSON.parse(bodyType) : [],
      skinTone: skinTone ? JSON.parse(skinTone) : [],
      colors: colors ? JSON.parse(colors) : [],
      brands: brands ? JSON.parse(brands) : [],
      tags: tags ? JSON.parse(tags) : [],
      season: season ? JSON.parse(season) : [],
      price: price ? JSON.parse(price) : {},
      addedBy: req.user.id
    });

    await outfit.save();

    res.status(201).json({ message: 'Outfit added to library successfully', outfit });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/admin/outfit-library/:id
// @desc    Update outfit in library
// @access  Private (Admin only)
router.put('/outfit-library/:id', async (req, res) => {
  try {
    const outfit = await OutfitLibrary.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!outfit) {
      return res.status(404).json({ message: 'Outfit not found' });
    }

    res.json({ message: 'Outfit updated successfully', outfit });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/outfit-library/:id
// @desc    Delete outfit from library
// @access  Private (Admin only)
router.delete('/outfit-library/:id', async (req, res) => {
  try {
    const outfit = await OutfitLibrary.findByIdAndDelete(req.params.id);

    if (!outfit) {
      return res.status(404).json({ message: 'Outfit not found' });
    }

    res.json({ message: 'Outfit deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get detailed analytics
// @access  Private (Admin only)
router.get('/analytics', async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (period) {
      case '24h':
        dateFilter = { createdAt: { $gte: new Date(now - 24 * 60 * 60 * 1000) } };
        break;
      case '7d':
        dateFilter = { createdAt: { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case '30d':
        dateFilter = { createdAt: { $gte: new Date(now - 30 * 24 * 60 * 60 * 1000) } };
        break;
      case '90d':
        dateFilter = { createdAt: { $gte: new Date(now - 90 * 24 * 60 * 60 * 1000) } };
        break;
    }

    // User growth
    const userGrowth = await User.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    // Recommendation trends
    const recommendationTrends = await Recommendation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    // Popular occasions
    const popularOccasions = await Recommendation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$occasion",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Popular styles
    const popularStyles = await Recommendation.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$stylePreference",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Revenue analytics (if needed)
    const premiumConversions = await User.countDocuments({
      ...dateFilter,
      'subscription.type': 'premium'
    });

    res.json({
      period,
      userGrowth,
      recommendationTrends,
      popularOccasions,
      popularStyles,
      premiumConversions
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
