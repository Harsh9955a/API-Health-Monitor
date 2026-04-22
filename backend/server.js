const express = require('express');
const http    = require('http');
const cors    = require('cors');
const dotenv  = require('dotenv');

const connectDB      = require('./config/db');
const { initSocket } = require('./socket/socketHandler');
const metricsLogger  = require('./middleware/metricsLogger');
const authRoutes     = require('./routes/auth');
const metricsRoutes  = require('./routes/metrics');

dotenv.config();
connectDB();

const app    = express();
const server = http.createServer(app);

initSocket(server);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(metricsLogger);

app.use('/api/auth',    authRoutes);
app.use('/api/metrics', metricsRoutes);

// Health check
app.get('/', (req, res) => res.json({ status: 'API Health Monitor Backend Running' }));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`\n🚀 Server running on http://localhost:${PORT}\n`));
