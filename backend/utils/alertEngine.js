const Alert = require('../models/Alert');

const THRESHOLDS = {
  LATENCY:    2000,  // ms
  ERROR_RATE: 0.3    // 30%
};

const recentRequests = [];

const checkAlerts = async (responseTime, success, io) => {
  recentRequests.push(success);
  if (recentRequests.length > 10) recentRequests.shift();

  const alerts = [];

  // Latency check
  if (responseTime > THRESHOLDS.LATENCY) {
    const alert = await Alert.create({
      type:      'HIGH_LATENCY',
      message:   `High latency detected: ${responseTime}ms`,
      value:     responseTime,
      threshold: THRESHOLDS.LATENCY
    });
    alerts.push(alert);
  }

  // Error rate check
  const errorRate = recentRequests.filter(s => !s).length / recentRequests.length;
  if (errorRate > THRESHOLDS.ERROR_RATE) {
    const alert = await Alert.create({
      type:      'ERROR_RATE',
      message:   `High error rate: ${(errorRate * 100).toFixed(1)}%`,
      value:     errorRate,
      threshold: THRESHOLDS.ERROR_RATE
    });
    alerts.push(alert);
  }

  if (io && alerts.length > 0) {
    alerts.forEach(a => io.emit('new_alert', a));
  }
};

module.exports = { checkAlerts };
