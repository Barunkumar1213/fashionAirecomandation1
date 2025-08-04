const express = require('express');
const Recommendation = require('../models/Recommendation');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/explore
// @desc    Get public approved recommendations
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    // Filters
    const filters = {
      isPublic: true,
      isApproved: true
    };

    if (req.query.gender) {
      filters['user.profile.gender'] = req.query.gender;
    }
    if (req.query.occasion) {
      filters.occasion = req.query.occasion;
    }
    if (req.query.style) {
      filters.stylePreference = req.query.style;
    }
    if (req.query.bodyType) {
      filters.bodyType = req.query.bodyType;
    }

    const recommendations = await Recommendation.find(filters)
      .populate('user', 'name profile.avatar profile.gender')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Recommendation.countDocuments(filters);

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

// @route   GET /api/explore/search
// @desc    Search public recommendations by tags
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { q, page = 1, limit = 12 } = req.query;
    const skip = (page - 1) * limit;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchRegex = new RegExp(q, 'i');
    
    const recommendations = await Recommendation.find({
      isPublic: true,
      isApproved: true,
      $or: [
        { tags: { $in: [searchRegex] } },
        { 'outfits.title': searchRegex },
        { 'outfits.description': searchRegex },
        { occasion: searchRegex },
        { stylePreference: searchRegex }
      ]
    })
    .populate('user', 'name profile.avatar')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const total = await Recommendation.countDocuments({
      isPublic: true,
      isApproved: true,
      $or: [
        { tags: { $in: [searchRegex] } },
        { 'outfits.title': searchRegex },
        { 'outfits.description': searchRegex },
        { occasion: searchRegex },
        { stylePreference: searchRegex }
      ]
    });

    res.json({
      recommendations,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      },
      query: q
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/explore/:id/like
// @desc    Like a public recommendation
// @access  Private
router.post('/:id/like', auth, async (req, res) => {
  try {
    const recommendation = await Recommendation.findById(req.params.id);

    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }

    if (!recommendation.isPublic || !recommendation.isApproved) {
      return res.status(403).json({ message: 'Cannot like this recommendation' });
    }

    // Check if already liked
    const existingLike = recommendation.likes.find(
      like => like.user.toString() === req.user.id
    );

    if (existingLike) {
      // Unlike
      recommendation.likes = recommendation.likes.filter(
        like => like.user.toString() !== req.user.id
      );
    } else {
      // Like
      recommendation.likes.push({ user: req.user.id });
    }

    await recommendation.save();

    res.json({
      liked: !existingLike,
      likeCount: recommendation.likes.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/explore/trending
// @desc    Get trending recommendations
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get recommendations with most likes in the last 7 days
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const recommendations = await Recommendation.aggregate([
      {
        $match: {
          isPublic: true,
          isApproved: true,
          createdAt: { $gte: weekAgo }
        }
      },
      {
        $addFields: {
          likeCount: { $size: '$likes' },
          saveCount: { $size: '$saves' }
        }
      },
      {
        $sort: { likeCount: -1, saveCount: -1, createdAt: -1 }
      },
      {
        $limit: limit
      },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
          pipeline: [
            { $project: { name: 1, 'profile.avatar': 1, 'profile.gender': 1 } }
          ]
        }
      },
      {
        $unwind: '$user'
      }
    ]);

    res.json(recommendations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/explore/stats
// @desc    Get explore section statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const totalPublic = await Recommendation.countDocuments({
      isPublic: true,
      isApproved: true
    });

    const occasionStats = await Recommendation.aggregate([
      {
        $match: { isPublic: true, isApproved: true }
      },
      {
        $group: {
          _id: '$occasion',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    const styleStats = await Recommendation.aggregate([
      {
        $match: { isPublic: true, isApproved: true }
      },
      {
        $group: {
          _id: '$stylePreference',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.json({
      totalPublic,
      occasionStats,
      styleStats
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
