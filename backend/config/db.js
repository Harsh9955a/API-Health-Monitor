const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // If a real MONGO_URI is set in .env, use it
    if (process.env.MONGO_URI && !process.env.MONGO_URI.includes('USE_MEMORY')) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('✅ MongoDB connected (external)');
      return;
    }

    // Otherwise spin up an in-memory MongoDB — no installation needed!
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    const uri    = mongod.getUri();
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected (in-memory — data resets on restart)');
    console.log('   Tip: set MONGO_URI in backend/.env to persist data');
  } catch (err) {
    console.error('❌ DB connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
