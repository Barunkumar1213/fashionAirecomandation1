const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

console.log('🧪 Testing User Registration...');

// Test MongoDB connection first
async function testMongoDB() {
  try {
    console.log('🔗 Testing MongoDB connection...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully');
    console.log('Database:', mongoose.connection.name);
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    return false;
  }
}

// Test user registration endpoint
async function testRegistration() {
  try {
    console.log('🔗 Testing registration endpoint...');
    
    const testUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpass123',
      gender: 'other',
      age: 25,
      stylePreferences: ['casual', 'minimalist']
    };

    const response = await axios.post('http://localhost:5002/api/auth/register', testUser, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });

    console.log('✅ Registration successful!');
    console.log('Response status:', response.status);
    console.log('User ID:', response.data.user.id);
    console.log('Token received:', response.data.token ? 'Yes' : 'No');
    
    return true;
  } catch (error) {
    console.error('❌ Registration failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', error.response.data);
    } else if (error.request) {
      console.error('No response from server. Is the server running on port 5002?');
    } else {
      console.error('Error:', error.message);
    }
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting registration tests...\n');
  
  // Test 1: MongoDB Connection
  const mongoOk = await testMongoDB();
  if (!mongoOk) {
    console.log('\n❌ MongoDB connection failed. Cannot proceed with registration test.');
    process.exit(1);
  }
  
  console.log('\n⏳ Waiting 2 seconds for server to be ready...');
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Test 2: Registration endpoint
  const regOk = await testRegistration();
  
  console.log('\n📊 Test Results:');
  console.log('MongoDB Connection:', mongoOk ? '✅ PASS' : '❌ FAIL');
  console.log('User Registration:', regOk ? '✅ PASS' : '❌ FAIL');
  
  if (mongoOk && regOk) {
    console.log('\n🎉 All tests passed! User registration is working.');
  } else {
    console.log('\n🚨 Some tests failed. Check the errors above.');
  }
  
  await mongoose.disconnect();
  process.exit(0);
}

runTests().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});
