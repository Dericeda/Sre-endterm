const express = require('express');
const client = require('prom-client');
const morgan = require('morgan');

function createService(config) {
  const app = express();
  const port = Number(process.env.PORT || config.port);
  const serviceName = config.name;
  const startedAt = Date.now();

  app.use(express.json());
  app.use(morgan('combined'));

  client.collectDefaultMetrics({
    prefix: `${serviceName.replace(/-/g, '_')}_`
  });

  const requestCounter = new client.Counter({
    name: 'http_requests_total',
    help: 'Total HTTP requests',
    labelNames: ['service', 'method', 'route', 'status']
  });

  const requestDuration = new client.Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['service', 'method', 'route', 'status'],
    buckets: [0.05, 0.1, 0.2, 0.5, 1, 2, 5]
  });

  app.use((req, res, next) => {
    const end = requestDuration.startTimer();
    res.on('finish', () => {
      const route = req.route?.path || req.path;
      const labels = {
        service: serviceName,
        method: req.method,
        route,
        status: String(res.statusCode)
      };
      requestCounter.inc(labels);
      end(labels);
    });
    next();
  });

  app.get('/health', (req, res) => {
    res.json({
      service: serviceName,
      status: 'ok',
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000)
    });
  });

  app.get('/ready', async (req, res) => {
    try {
      if (config.readiness) {
        await config.readiness();
      }
      res.json({ service: serviceName, ready: true });
    } catch (error) {
      res.status(503).json({ service: serviceName, ready: false, error: error.message });
    }
  });

  app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
  });

  app.get('/', (req, res) => {
    res.json({
      service: serviceName,
      version: process.env.VERSION || '1.0.0',
      endpoints: config.endpoints || []
    });
  });

  if (config.routes) {
    config.routes(app);
  }

  app.use((err, req, res, next) => {
    console.error(`[${serviceName}]`, err);
    res.status(500).json({ error: 'internal_error', service: serviceName });
  });

  app.listen(port, () => {
    console.log(`${serviceName} listening on ${port}`);
  });

  return app;
}

module.exports = { createService };
