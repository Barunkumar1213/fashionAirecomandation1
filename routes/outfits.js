const express = require('express');
const OutfitLibrary = require('../models/OutfitLibrary');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/outfits/library
// @desc    Get outfit library items for recommendations
// @access  Private
router.get('/library', auth, async (req, res) => {
  try {
    const {
      category,
      occasion,
      style,
      gender,
      bodyType,
      skinTone,
      limit = 50
    } = req.query;

    const filter = { isActive: true };

    if (category) filter.category = category;
    if (occasion) filter.occasion = { $in: [occasion] };
    if (style) filter.style = { $in: [style] };
    if (gender) filter.gender = { $in: [gender] };
    if (bodyType) filter.bodyType = { $in: [bodyType, 'all'] };
    if (skinTone) filter.skinTone = { $in: [skinTone, 'all'] };

    const outfits = await OutfitLibrary.find(filter)
      .limit(parseInt(limit))
      .sort({ usageCount: -1, createdAt: -1 });

    res.json(outfits);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/outfits/categories
// @desc    Get available categories and filters
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = [
      'top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessories', 'bag', 'complete-outfit'
    ];

    const occasions = [
      'work', 'casual', 'date', 'wedding', 'party', 'formal', 'travel', 'gym', 'beach'
    ];

    const styles = [
      'casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty'
    ];

    const bodyTypes = [
      'slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall'
    ];

    const skinTones = [
      'fair', 'light', 'medium', 'olive', 'dark', 'deep'
    ];

    res.json({
      categories,
      occasions,
      styles,
      bodyTypes,
      skinTones
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
