import mongoose from 'mongoose';

let mongoMemoryServerInstance = null;

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/visiontrack';
  const isProduction = process.env.NODE_ENV === 'production';
  // In production, never fall back to in-memory DB; strictly require the configured MongoDB Atlas / URI
  const autoFallback = !isProduction && (process.env.USE_IN_MEMORY_DB === 'true' || process.env.USE_IN_MEMORY_DB === 'auto');

  try {
    // Attempt connecting to the configured MongoDB URI
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    if (autoFallback) {
      console.warn(`[Database] Could not connect to external MongoDB (${mongoUri}). Initializing in-memory MongoDB server...`);
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongoMemoryServerInstance = await MongoMemoryServer.create();
        const memoryUri = mongoMemoryServerInstance.getUri();
        const conn = await mongoose.connect(memoryUri);
        console.log(`[Database] In-Memory MongoDB running & connected at: ${memoryUri}`);
        return conn;
      } catch (memErr) {
        console.error('[Database] Failed to start in-memory MongoDB:', memErr.message);
        throw memErr;
      }
    } else {
      console.error(`[Database] Connection Error: ${err.message}`);
      throw err;
    }
  }
};

export const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServerInstance) {
      await mongoMemoryServerInstance.stop();
    }
    console.log('[Database] MongoDB disconnected successfully.');
  } catch (err) {
    console.error('[Database] Disconnect error:', err.message);
  }
};
