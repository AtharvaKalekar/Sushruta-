import mongoose from 'mongoose';

/**
 * Connect to MongoDB (Local or Remote)
 * Uses MONGO_URI from environment variables
 * For local MongoDB: mongodb://localhost:27017/sushruta
 */
export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};
