const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  type:        { type: String, enum: ['HIGH_LATENCY', 'ERROR_RATE'], required: true },
  message:     { type: String, required: true },
  value:       { type: Number },
  threshold:   { type: Number },
  triggeredAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', alertSchema);
