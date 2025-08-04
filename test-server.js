const mongoose = require('mongoose');
const express = require('express');
require('dotenv').config();

const app = express();
app.use(express.json());

console.log('🚀 Starting AI Fashion Board Server Test...');

// Test MongoDB connection
async function testMongoDB() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully!');
    console.log('Database:', mongoose.connection.name);
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    return false;
  }
}

// Simple test route
app.get('/test', (req, res) => {
  res.json({ 
    message: 'Server is working!', 
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Test registration route
app.post('/api/auth/register', async (req, res) => {
  try {
    console.log('📝 Registration attempt:', req.body);
    
    // Simple validation
    const { name, email, password, gender } = req.body;
    
    if (!name || !email || !password || !gender) {
      return res.status(400).json({ 
        message: 'Missing required fields',
        required: ['name', 'email', 'password', 'gender']
      });
    }

    // For now, just return success without saving to DB
    res.status(201).json({
      message: 'Registration test successful!',
      user: {
        name,
        email,
        gender
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Start server
async function startServer() {
  const mongoOk = await testMongoDB();
  
  const PORT = process.env.PORT || 5002;
  
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`🌐 Test URL: http://localhost:${PORT}/test`);
    console.log(`📝 Registration URL: http://localhost:${PORT}/api/auth/register`);
    console.log(`📊 MongoDB Status: ${mongoOk ? 'Connected' : 'Failed'}`);
  });
}

startServer().catch(error => {
  console.error('❌ Server startup failed:', error);
  process.exit(1);
});
