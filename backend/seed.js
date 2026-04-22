/**
 * seed.js — Pre-populates the database with demo data
 * Works with both in-memory MongoDB and real MongoDB Atlas
 */

require('dotenv').config({ path: __dirname + '/.env' });

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true },
  password: String, createdAt: { type: Date, default: Date.now }
});
const metricSchema = new mongoose.Schema({
  apiName: String, responseTime: Number, statusCode: Number,
  success: Boolean, method: String, path: String,
  timestamp: { type: Date, default: Date.now }
});
const alertSchema = new mongoose.Schema({
  type: String, message: String, value: Number,
  threshold: Number, triggeredAt: { type: Date, default: Date.now }
});

const User   = mongoose.model('User',   userSchema);
const Metric = mongoose.model('Metric', metricSchema);
const Alert  = mongoose.model('Alert',  alertSchema);

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[rand(0, arr.length - 1)];

const ROUTES = [
  { method: 'GET',    path: '/api/users' },
  { method: 'GET',    path: '/api/products' },
  { method: 'POST',   path: '/api/orders' },
  { method: 'GET',    path: '/api/inventory' },
  { method: 'PUT',    path: '/api/users/profile' },
  { method: 'GET',    path: '/api/reports' },
  { method: 'POST',   path: '/api/payments' },
  { method: 'GET',    path: '/api/health' },
];

async function seed() {
  console.log('\n  Seeding demo data...');

  // Connect — prefer real URI, fall back to in-memory
  let uri = process.env.MONGO_URI || '';
  if (!uri || uri.includes('USE_MEMORY')) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    uri = mongod.getUri();
  }

  await mongoose.connect(uri);

  // Demo user
  const email = 'demo@apimonitor.dev';
  const exists = await User.findOne({ email });
  if (!exists) {
    const hash = await bcrypt.hash('demo1234', 12);
    await User.create({ name: 'Demo User', email, password: hash });
    console.log('  [OK] Demo user created');
  }

  // Historical metrics
  const count = await Metric.countDocuments();
  if (count < 10) {
    const TWO_HOURS = 2 * 60 * 60 * 1000;
    const now       = Date.now();
    const docs      = [];

    for (let i = 0; i < 120; i++) {
      const rt     = pick([rand(30,200), rand(100,500), rand(400,900), rand(1800,2600)]);
      const status = Math.random() < 0.88 ? pick([200,200,201,204]) : pick([400,404,500]);
      const route  = pick(ROUTES);
      docs.push({
        apiName:      `${route.method} ${route.path}`,
        responseTime: rt,
        statusCode:   status,
        success:      status < 400,
        method:       route.method,
        path:         route.path,
        timestamp:    new Date(now - TWO_HOURS + Math.floor((i / 120) * TWO_HOURS))
      });
    }
    await Metric.insertMany(docs);
    console.log('  [OK] 120 metrics inserted');
  }

  // Sample alerts
  const alertCount = await Alert.countDocuments();
  if (alertCount === 0) {
    await Alert.insertMany([
      { type: 'HIGH_LATENCY', message: 'High latency detected: 2341ms', value: 2341, threshold: 2000, triggeredAt: new Date(Date.now() - 45*60*1000) },
      { type: 'ERROR_RATE',   message: 'High error rate: 35.0%',        value: 0.35, threshold: 0.3,  triggeredAt: new Date(Date.now() - 20*60*1000) },
      { type: 'HIGH_LATENCY', message: 'High latency detected: 3120ms', value: 3120, threshold: 2000, triggeredAt: new Date(Date.now() -  5*60*1000) },
    ]);
    console.log('  [OK] 3 sample alerts inserted');
  }

  await mongoose.disconnect();
  console.log('  Seed complete!\n');
}

seed().catch(err => {
  // Don't crash the startup script if seed fails
  console.log('  Seed skipped (backend may not be ready yet, that is OK)\n');
  process.exit(0);
});
