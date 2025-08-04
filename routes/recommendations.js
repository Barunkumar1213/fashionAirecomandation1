const express = require('express');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Recommendation = require('../models/Recommendation');
const OutfitLibrary = require('../models/OutfitLibrary');
const { auth, recommendationLimit, premiumAuth } = require('../middleware/auth');

const router = express.Router();

// Configure Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for photo uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// AI Fashion Recommendation Service
class FashionAIService {
  static async generateRecommendations(userProfile, occasion, bodyType, skinTone, stylePreference, userPhoto = null) {
    const startTime = Date.now();
    
    try {
      // Use gemini-pro instead of gemini-1.5-pro for better free tier compatibility
      const modelName = "gemini-pro";
      console.log(`Using model: ${modelName}`);
      
      // Initialize the model with reduced parameters for free tier
      const model = genAI.getGenerativeModel({ 
        model: modelName,
        generationConfig: {
          temperature: 0.7,  // Reduced from 0.9
          topP: 0.8,        // Added to reduce token usage
          maxOutputTokens: 1024,  // Reduced from 2048
        },
      });
      
      // Build AI prompt
      const prompt = this.buildPrompt(userProfile, occasion, bodyType, skinTone, stylePreference, userPhoto);
      
      let result;
      if (userPhoto) {
        // For image-based recommendations
        const imageResponse = await fetch(userPhoto);
        const imageBuffer = await imageResponse.arrayBuffer();
        const imageBase64 = Buffer.from(imageBuffer).toString('base64');
        
        // For the latest API, we need to use generateContent with parts
        const imagePart = {
          inlineData: {
            data: imageBase64,
            mimeType: "image/jpeg"
          }
        };
        
        result = await model.generateContent({
          contents: [
            {
              role: "user",
              parts: [
                { text: prompt },
                imagePart
              ]
            }
          ]
        });
      } else {
        // For text-based recommendations
        result = await model.generateContent({
          contents: [
            {
              role: "user",
              parts: [
                { text: prompt }
              ]
            }
          ]
        });
      }

      const response = await result.response;
      const aiResponse = response.text();
      console.log('AI Response:', aiResponse.substring(0, 200) + '...');
      
      const outfits = this.parseAIResponse(aiResponse);
      
      return {
        outfits,
        aiPrompt: prompt,
        aiResponse,
        generationTime: Date.now() - startTime,
        modelUsed: modelName
      };
    } catch (error) {
      console.error('AI Generation Error:', error);
      throw new Error(`Failed to generate recommendations: ${error.message}`);
    }
  }

  static buildPrompt(userProfile, occasion, bodyType, skinTone, stylePreference, userPhoto) {
    const basePrompt = `You are a professional fashion stylist and AI assistant. Generate 3 distinct outfit recommendations in JSON format.

User Profile:
- Gender: ${userProfile.gender}
- Age: ${userProfile.age || 'Not specified'}
- Body Type: ${bodyType}
- Skin Tone: ${skinTone}
- Style Preference: ${stylePreference}
- Occasion: ${occasion}

${userPhoto ? `IMPORTANT: Analyze the uploaded image to understand:
- Current clothing style and fit
- Body proportions and shape
- Color preferences
- Personal style indicators
- What works well and what could be improved

Use this visual information to provide more personalized recommendations.` : ''}

Requirements:
1. Each outfit should be complete (top, bottom, shoes, accessories)
2. Consider body type for flattering fits
3. Match colors to skin tone
4. Appropriate for the occasion
5. Align with style preference
${userPhoto ? '6. Take into account visual analysis from the uploaded image' : ''}

Return ONLY a valid JSON array with 3 objects, each containing:
{
  "title": "Outfit name",
  "description": "Detailed description explaining why this works",
  "items": [
    {
      "category": "top|bottom|dress|outerwear|shoes|accessories|bag",
      "item": "Specific item name",
      "color": "Color",
      "description": "Why this item works"
    }
  ],
  "styleNotes": "Additional styling tips",
  "confidence": 85
}

Ensure the response is valid JSON format only, no additional text.`;
    
    return basePrompt;
  }

  static parseAIResponse(response) {
    try {
      // Clean the response to extract JSON
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      
      const outfits = JSON.parse(jsonMatch[0]);
      
      // Validate and enhance outfits
      return outfits.map(outfit => ({
        title: outfit.title || 'Stylish Outfit',
        description: outfit.description || 'A great outfit choice',
        items: outfit.items || [],
        styleNotes: outfit.styleNotes || '',
        confidence: outfit.confidence || 85,
        mainImageUrl: this.getOutfitImageUrl(outfit)
      }));
    } catch (error) {
      console.error('Parse Error:', error);
      // Return fallback outfits
      return this.getFallbackOutfits();
    }
  }

  static getOutfitImageUrl(outfit) {
    // In a real app, you'd generate or fetch appropriate images
    // For now, return a placeholder
    return `https://via.placeholder.com/400x600/FF6B6B/FFFFFF?text=${encodeURIComponent(outfit.title)}`;
  }

  static getFallbackOutfits() {
    return [
      {
        title: "Classic Casual",
        description: "A timeless casual look perfect for everyday wear",
        items: [
          { category: "top", item: "White cotton t-shirt", color: "White", description: "Versatile and comfortable" },
          { category: "bottom", item: "Dark wash jeans", color: "Dark blue", description: "Flattering and classic" },
          { category: "shoes", item: "White sneakers", color: "White", description: "Comfortable and stylish" }
        ],
        styleNotes: "Keep it simple and comfortable",
        confidence: 80,
        mainImageUrl: "https://via.placeholder.com/400x600/4ECDC4/FFFFFF?text=Classic+Casual"
      }
    ];
  }
}

// @route   POST /api/recommendations/generate
// @desc    Generate outfit recommendations
// @access  Private
router.post('/generate', auth, recommendationLimit, premiumAuth, upload.single('photo'), [
  body('occasion').isIn(['work', 'casual', 'date', 'wedding', 'party', 'formal', 'travel', 'gym', 'beach']),
  body('bodyType').optional().isIn(['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall']),
  body('skinTone').optional().isIn(['fair', 'light', 'medium', 'olive', 'dark', 'deep']),
  body('stylePreference').optional().isIn(['casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { occasion, bodyType, skinTone, stylePreference } = req.body;
    const user = await User.findById(req.user.id);

    // Use provided values or fall back to user profile
    const finalBodyType = bodyType || user.profile.bodyType || 'athletic';
    const finalSkinTone = skinTone || user.profile.skinTone || 'medium';
    const finalStylePreference = stylePreference || user.profile.stylePreferences[0] || 'casual';

    let userPhotoUrl = null;
    
    // Handle photo upload if provided
    if (req.file) {
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          {
            resource_type: 'image',
            folder: 'ai-fashion-board/user-photos',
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
      userPhotoUrl = result.secure_url;
    }

    // Generate AI recommendations
    const aiResult = await FashionAIService.generateRecommendations(
      user.profile,
      occasion,
      finalBodyType,
      finalSkinTone,
      finalStylePreference,
      userPhotoUrl
    );

    // Create recommendation record
    const recommendation = new Recommendation({
      user: user._id,
      occasion,
      bodyType: finalBodyType,
      skinTone: finalSkinTone,
      stylePreference: finalStylePreference,
      outfits: aiResult.outfits,
      aiPrompt: aiResult.aiPrompt,
      aiResponse: aiResult.aiResponse,
      userPhoto: userPhotoUrl,
      metadata: {
        generationTime: aiResult.generationTime,
        modelUsed: aiResult.modelUsed,
        version: '1.0'
      }
    });

    await recommendation.save();

    // Update user usage
    user.usage.dailyRecommendations += 1;
    user.usage.lastRecommendationDate = new Date();
    await user.save();

    res.json({
      recommendation,
      remainingRecommendations: req.isPremium ? 'unlimited' : Math.max(0, 1 - user.usage.dailyRecommendations)
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to generate recommendations' });
  }
});

// @route   POST /api/recommendations/generate-from-image
// @desc    Generate outfit recommendations from uploaded image
// @access  Private
router.post('/generate-from-image', auth, recommendationLimit, premiumAuth, [
  body('imageUrl').notEmpty().withMessage('Image URL is required'),
  body('occasion').notEmpty().withMessage('Occasion is required'),
  body('bodyType').optional().isIn(['slim', 'athletic', 'curvy', 'plus-size', 'petite', 'tall']),
  body('skinTone').optional().isIn(['fair', 'light', 'medium', 'olive', 'dark', 'deep']),
  body('stylePreference').optional().isIn(['casual', 'formal', 'party', 'streetwear', 'bohemian', 'minimalist', 'vintage', 'sporty'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { imageUrl, occasion, bodyType, skinTone, stylePreference } = req.body;
    const user = await User.findById(req.user.id);

    // Use provided values or fall back to user profile
    const finalBodyType = bodyType || user.profile.bodyType || 'athletic';
    const finalSkinTone = skinTone || user.profile.skinTone || 'medium';
    const finalStylePreference = stylePreference || user.profile.stylePreferences[0] || 'casual';

    // Generate AI recommendations with the uploaded image
    const aiResult = await FashionAIService.generateRecommendations(
      user.profile,
      occasion,
      finalBodyType,
      finalSkinTone,
      finalStylePreference,
      imageUrl // Pass the uploaded image URL
    );

    // Create recommendation record
    const recommendation = new Recommendation({
      user: user._id,
      occasion,
      bodyType: finalBodyType,
      skinTone: finalSkinTone,
      stylePreference: finalStylePreference,
      outfits: aiResult.outfits,
      aiPrompt: aiResult.aiPrompt,
      aiResponse: aiResult.aiResponse,
      userPhoto: imageUrl,
      metadata: {
        generationTime: aiResult.generationTime,
        modelUsed: aiResult.modelUsed,
        version: '1.0'
      }
    });

    await recommendation.save();

    // Update user usage
    user.usage.dailyRecommendations += 1;
    user.usage.lastRecommendationDate = new Date();
    await user.save();

    res.json({
      recommendation,
      remainingRecommendations: req.isPremium ? 'unlimited' : Math.max(0, 1 - user.usage.dailyRecommendations)
    });

  } catch (error) {
    console.error('Generate from image error:', error);
    res.status(500).json({ message: 'Failed to generate recommendations from image' });
  }
});

// @route   GET /api/recommendations/history
// @desc    Get user's recommendation history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const recommendations = await Recommendation.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name profile.avatar');

    const total = await Recommendation.countDocuments({ user: req.user.id });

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

// @route   GET /api/recommendations/:id
// @desc    Get specific recommendation
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const recommendation = await Recommendation.findById(req.params.id)
      .populate('user', 'name profile.avatar');

    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }

    // Check if user owns this recommendation or if it's public
    if (recommendation.user._id.toString() !== req.user.id && !recommendation.isPublic) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(recommendation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/recommendations/:id/publish
// @desc    Publish recommendation to explore section
// @access  Private
router.put('/:id/publish', auth, async (req, res) => {
  try {
    const recommendation = await Recommendation.findById(req.params.id);

    if (!recommendation) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }

    if (recommendation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    recommendation.isPublic = true;
    recommendation.isApproved = false; // Requires admin approval
    await recommendation.save();

    res.json({ message: 'Recommendation submitted for approval' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/recommendations/:id/regenerate
// @desc    Regenerate recommendation with different prompt
// @access  Private
router.post('/:id/regenerate', auth, recommendationLimit, premiumAuth, async (req, res) => {
  try {
    const originalRecommendation = await Recommendation.findById(req.params.id);

    if (!originalRecommendation) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }

    if (originalRecommendation.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(req.user.id);

    // Generate new recommendations with same parameters
    const aiResult = await FashionAIService.generateRecommendations(
      user.profile,
      originalRecommendation.occasion,
      originalRecommendation.bodyType,
      originalRecommendation.skinTone,
      originalRecommendation.stylePreference,
      originalRecommendation.userPhoto
    );

    // Create new recommendation
    const newRecommendation = new Recommendation({
      user: user._id,
      occasion: originalRecommendation.occasion,
      bodyType: originalRecommendation.bodyType,
      skinTone: originalRecommendation.skinTone,
      stylePreference: originalRecommendation.stylePreference,
      outfits: aiResult.outfits,
      aiPrompt: aiResult.aiPrompt,
      aiResponse: aiResult.aiResponse,
      userPhoto: originalRecommendation.userPhoto,
      metadata: {
        generationTime: aiResult.generationTime,
        modelUsed: aiResult.modelUsed,
        version: '1.0'
      }
    });

    await newRecommendation.save();

    // Update user usage
    user.usage.dailyRecommendations += 1;
    await user.save();

    res.json({
      recommendation: newRecommendation,
      remainingRecommendations: req.isPremium ? 'unlimited' : Math.max(0, 1 - user.usage.dailyRecommendations)
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to regenerate recommendations' });
  }
});

module.exports = router;
