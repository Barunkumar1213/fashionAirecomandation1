const mongoose = require('mongoose');
require('dotenv').config();

console.log('🔍 Testing MongoDB Atlas Connection...');
console.log('MongoDB URI:', process.env.MONGODB_URI ? 'Found in .env' : 'NOT FOUND');

// Show partial URI for debugging (hide password)
if (process.env.MONGODB_URI) {
  const uriParts = process.env.MONGODB_URI.split('@');
  if (uriParts.length > 1) {
    console.log('Cluster:', uriParts[1]);
  }
}

// Connection options for better Atlas compatibility
const options = {
  serverSelectionTimeoutMS: 10000, // 10 seconds
  socketTimeoutMS: 45000, // 45 seconds
  bufferMaxEntries: 0,
  maxPoolSize: 10,
  minPoolSize: 5
};

console.log('🔗 Attempting connection with timeout settings...');

// Test the connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-fashion-board', options)
.then(() => {
  console.log('✅ MongoDB Atlas connected successfully!');
  console.log('Database name:', mongoose.connection.name);
  console.log('Connection state:', mongoose.connection.readyState);
  console.log('Host:', mongoose.connection.host);
  console.log('Port:', mongoose.connection.port);
  
  // Test a simple operation
  console.log('🧪 Testing database operation...');
  return mongoose.connection.db.admin().ping();
})
.then(() => {
  console.log('✅ Database ping successful!');
  process.exit(0);
})
.catch(err => {
  console.error('❌ MongoDB Atlas connection failed:');
  console.error('Error name:', err.name);
  console.error('Error message:', err.message);
  
  if (err.name === 'MongoServerSelectionError') {
    console.error('\n🚨 This is a server selection error. Common causes:');
    console.error('1. IP address not whitelisted in MongoDB Atlas');
    console.error('2. Incorrect username/password');
    console.error('3. Network connectivity issues');
    console.error('4. Cluster is paused or unavailable');
  }
  
  if (err.code) {
    console.error('Error code:', err.code);
  }
  
  console.error('\n📝 Full error details:');
  console.error(err);
  process.exit(1);
});

// Handle connection events
mongoose.connection.on('connecting', () => {
  console.log('🔄 Connecting to MongoDB Atlas...');
});

mongoose.connection.on('connected', () => {
  console.log('🔗 Connected to MongoDB Atlas');
});

mongoose.connection.on('disconnected', () => {
  console.log('❌ Disconnected from MongoDB Atlas');
});

// Set a timeout to avoid hanging
setTimeout(() => {
  console.log('⏰ Connection test timed out after 15 seconds');
  console.log('\n💡 Troubleshooting tips:');
  console.log('1. Check if your IP is whitelisted in MongoDB Atlas');
  console.log('2. Verify your username and password');
  console.log('3. Ensure your cluster is running');
  console.log('4. Check your internet connection');
  process.exit(1);
}, 15000);
