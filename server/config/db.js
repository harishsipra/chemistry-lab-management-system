const mongoose = require('mongoose');
const { ensureSeeded } = require('../utils/seed');

let cached = globalThis.__mongooseCache;
if (!cached) {
  cached = globalThis.__mongooseCache = { conn: null, promise: null };
}

const getMongoUri = () => {
  return process.env.MONGODB_URI || process.env.MONGO_URI || '';
};

const connectDB = async ({ autoSeed = true } = {}) => {
  if (mongoose.connection.readyState === 1) {
    if (autoSeed) {
      await ensureSeeded().catch((err) => {
        console.error('[Seed Warning]', err.message);
      });
    }
    return mongoose.connection;
  }

  const configuredUri = getMongoUri();
  if (process.env.VERCEL && !configuredUri) {
    const err = new Error(
      'MONGODB_URI environment variable is not configured in Vercel Project Settings.'
    );
    err.statusCode = 503;
    throw err;
  }

  const mongoUri = configuredUri || 'mongodb://127.0.0.1:27017/chemistry_lab_db';

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 10000
      })
      .then((m) => {
        console.log(`[MongoDB] Database Connected: ${m.connection.host}/${m.connection.name}`);
        return m;
      })
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
    if (autoSeed) {
      await ensureSeeded().catch((err) => {
        console.error('[Seed Warning]', err.message);
      });
    }
    return cached.conn;
  } catch (error) {
    console.error(`[MongoDB Error] ${error.message}`);
    if (!process.env.VERCEL) {
      console.error('Tip: Make sure MongoDB service is running (e.g., net start MongoDB in an admin terminal).');
    }
    error.statusCode = error.statusCode || 503;
    throw error;
  }
};

module.exports = connectDB;
module.exports.getMongoUri = getMongoUri;
