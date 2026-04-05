const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI;
    
    if (!MONGO_URI) {
      throw new Error('MONGO_URI is missing in environment variables.');
    }

    // Connect to MongoDB
    const conn = await mongoose.connect(MONGO_URI);
    
    // conn.connection.host gives us the specific cluster address we connected to
    console.log(`✅ MongoDB connected successfully: ${conn.connection.host}`);
    
  } catch (error) {
    console.error(`❌ Failed to connect to MongoDB: ${error.message}`);
    process.exit(1); // Exit process with failure so the server doesn't hang
  }
};

module.exports = connectDB;