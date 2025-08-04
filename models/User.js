const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: function() {
      return !this.googleId; // Password required only if not Google OAuth user
    }
  },
  googleId: {
    type: String,
    sparse: true
  },
  profile: {
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      required: true
    },
    age: {
      type: Number,
      min: 13,
      max: 100
    },
    bodyType: {
      type: String,
      enum: ['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall']
    },
    skinTone: {
      type: String,
      enum: ['fair', 'light', 'medium', 'olive', 'dark', 'deep']
    },
    stylePreferences: [{
      type: String,
      enum: ['casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty']
    }],
    avatar: {
      type: String // Cloudinary URL
    }
  },
  subscription: {
    type: {
      type: String,
      enum: ['free', 'premium'],
      default: 'free'
    },
    stripeCustomerId: String,
    stripeSubscriptionId: String,
    currentPeriodEnd: Date,
    status: {
      type: String,
      enum: ['active', 'canceled', 'past_due'],
      default: 'active'
    }
  },
  usage: {
    dailyRecommendations: {
      type: Number,
      default: 0
    },
    lastRecommendationDate: {
      type: Date,
      default: Date.now
    }
  },
  savedOutfits: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recommendation'
  }],
  isAdmin: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Reset daily recommendations count
UserSchema.methods.resetDailyCount = function() {
  const today = new Date();
  const lastDate = new Date(this.usage.lastRecommendationDate);
  
  if (today.toDateString() !== lastDate.toDateString()) {
    this.usage.dailyRecommendations = 0;
    this.usage.lastRecommendationDate = today;
  }
};

// Check if user can get recommendations
UserSchema.methods.canGetRecommendation = function() {
  this.resetDailyCount();
  
  if (this.subscription.type === 'premium') {
    return true;
  }
  
  return this.usage.dailyRecommendations < 1;
};

module.exports = mongoose.model('User', UserSchema);
