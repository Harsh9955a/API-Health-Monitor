const mongoose = require('mongoose');

const metricSchema = new mongoose.Schema({
  apiName:      { type: String, required: true },
  responseTime: { type: Number, required: true },
  statusCode:   { type: Number, required: true },
  success:      { type: Boolean, required: true },
  method:       { type: String },
  path:         { type: String },
  timestamp:    { type: Date, default: Date.now }
});

module.exports = mongoose.model('Metric', metricSchema);
