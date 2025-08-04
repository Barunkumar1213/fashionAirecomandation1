const mongoose = require('mongoose');

const OutfitLibrarySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessories', 'bag', 'complete-outfit']
  },
  occasion: [{
    type: String,
    enum: ['work', 'casual', 'date', 'wedding', 'party', 'formal', 'travel', 'gym', 'beach']
  }],
  style: [{
    type: String,
    enum: ['casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty']
  }],
  gender: [{
    type: String,
    enum: ['male', 'female', 'unisex']
  }],
  bodyType: [{
    type: String,
    enum: ['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall', 'all']
  }],
  skinTone: [{
    type: String,
    enum: ['fair', 'light', 'medium', 'olive', 'dark', 'deep', 'all']
  }],
  colors: [String],
  brands: [String],
  tags: [String],
  price: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  season: [{
    type: String,
    enum: ['spring', 'summer', 'fall', 'winter', 'all-season']
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  usageCount: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0
    },
    count: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Index for better search performance
OutfitLibrarySchema.index({ occasion: 1, style: 1, gender: 1 });
OutfitLibrarySchema.index({ bodyType: 1, skinTone: 1 });
OutfitLibrarySchema.index({ tags: 1 });
OutfitLibrarySchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model('OutfitLibrary', OutfitLibrarySchema);
