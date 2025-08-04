const mongoose = require('mongoose');

const OutfitItemSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: ['top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessories', 'bag']
  },
  item: {
    type: String,
    required: true
  },
  color: String,
  brand: String,
  description: String,
  imageUrl: String
});

const RecommendationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  occasion: {
    type: String,
    required: true,
    enum: ['work', 'casual', 'date', 'wedding', 'party', 'formal', 'travel', 'gym', 'beach']
  },
  bodyType: {
    type: String,
    enum: ['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall']
  },
  skinTone: {
    type: String,
    enum: ['fair', 'light', 'medium', 'olive', 'dark', 'deep']
  },
  stylePreference: {
    type: String,
    enum: ['casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty']
  },
  outfits: [{
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    items: [OutfitItemSchema],
    mainImageUrl: String,
    styleNotes: String,
    confidence: {
      type: Number,
      min: 0,
      max: 100,
      default: 85
    }
  }],
  aiPrompt: {
    type: String,
    required: true
  },
  aiResponse: {
    type: String,
    required: true
  },
  userPhoto: {
    type: String // Cloudinary URL if user uploaded photo
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  likes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  saves: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  tags: [String],
  metadata: {
    generationTime: Number, // milliseconds
    modelUsed: String,
    version: {
      type: String,
      default: '1.0'
    }
  }
}, {
  timestamps: true
});

// Index for better query performance
RecommendationSchema.index({ user: 1, createdAt: -1 });
RecommendationSchema.index({ isPublic: 1, isApproved: 1, createdAt: -1 });
RecommendationSchema.index({ occasion: 1, bodyType: 1, stylePreference: 1 });
RecommendationSchema.index({ tags: 1 });

// Virtual for like count
RecommendationSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Virtual for save count
RecommendationSchema.virtual('saveCount').get(function() {
  return this.saves.length;
});

module.exports = mongoose.model('Recommendation', RecommendationSchema);
