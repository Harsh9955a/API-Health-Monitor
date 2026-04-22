const router = require('express').Router();
const Metric = require('../models/Metric');
const Alert  = require('../models/Alert');

// GET /api/metrics — last 100 metrics
router.get('/', async (req, res) => {
  try {
    const metrics = await Metric.find().sort({ timestamp: -1 }).limit(100);
    res.json(metrics);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// GET /api/metrics/stats — aggregated stats
router.get('/stats', async (req, res) => {
  try {
    const metrics   = await Metric.find().sort({ timestamp: -1 }).limit(100);
    const total     = metrics.length;
    const avgLat    = total > 0 ? metrics.reduce((s, m) => s + m.responseTime, 0) / total : 0;
    const errorRate = total > 0 ? metrics.filter(m => !m.success).length / total : 0;
    res.json({
      total,
      avgLatency: avgLat.toFixed(2),
      errorRate:  (errorRate * 100).toFixed(1)
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// GET /api/metrics/alerts — recent alerts
router.get('/alerts', async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ triggeredAt: -1 }).limit(20);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;
