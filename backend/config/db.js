// Database Connection Configuration
// For MongoDB Atlas with non-SRV connection string (to avoid DNS issues):
// mongodb://<username>:<password>@ac-shard-shard-0.shard-00-0.xxx.mongodb.net:27017,ac-shard-shard-1.shard-00-1.xxx.mongodb.net:27017,ac-shard-shard-2.shard-00-2.xxx.mongodb.net:27017/<database>?retryWrites=true&w=majority&ssl=true

// For local MongoDB instance (if Atlas is unavailable):
// mongodb://localhost:27017/tamper_logs

const mongoose = require('mongoose');

// Connection options for better reliability
// Mongoose 9.x enables these by default; passing them explicitly may cause issues
const options = {
  serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
  maxPoolSize: 10, // Maintain up to 10 socket connections
  family: 4, // Use IPv4, skip IPv6
};

// Connection string - choose one based on your setup:
// For local MongoDB:
const localUri = 'mongodb://localhost:27017/tamper_evident_log';

// For MongoDB Atlas (non-SRV format - avoid DNS resolution issues):
// const atlasUri = 'mongodb+srv://username:password@cluster0.mongodb.net/tamper_evident_log?retryWrites=true&w=majority';

// For MongoDB Atlas with specific server hosts (avoids _mongodb._tcp SRV lookup):
// const atlasUri = 'mongodb://cluster0-shard-00-0.xxx.mongodb.net:27017,cluster0-shard-00-1.xxx.mongodb.net:27017,cluster0-shard-00-2.xxx.mongodb.net:27017/tamper_evident_log?retryWrites=true&w=majority&ssl=true';

const uri = process.env.MONGODB_URI || localUri;

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(uri, options);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    // Exit process with failure
    process.exit(1);
  }
};

module.exports = connectDB;