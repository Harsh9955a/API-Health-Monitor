const Metric          = require('../models/Metric');
const { getIO }       = require('../socket/socketHandler');
const { checkAlerts } = require('../utils/alertEngine');

const SKIP_PATHS = ['/favicon.ico'];

const metricsLogger = async (req, res, next) => {
  if (SKIP_PATHS.includes(req.path)) return next();

  const start = Date.now();

  res.on('finish', async () => {
    try {
      const responseTime = Date.now() - start;
      const success      = res.statusCode < 400;
      const apiName      = `${req.method} ${req.path}`;

      const metric = await Metric.create({
        apiName,
        responseTime,
        statusCode: res.statusCode,
        success,
        method: req.method,
        path:   req.path
      });

      const io = getIO();
      if (io) io.emit('new_metric', metric);

      await checkAlerts(responseTime, success, io);
    } catch (err) {
      console.error('Metrics logger error:', err.message);
    }
  });

  next();
};

module.exports = metricsLogger;
