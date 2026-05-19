const express = require('express');
const client = require('prom-client');
const morgan = require('morgan');
const path = require('path');

const app = express();
const port = Number(process.env.PORT || 3000);

const services = {
  auth: process.env.AUTH_URL || 'http://auth:3001',
  product: process.env.PRODUCT_URL || 'http://product:3002',
  order: process.env.ORDER_URL || 'http://order:3003',
  payment: process.env.PAYMENT_URL || 'http://payment:3004',
  notification: process.env.NOTIFICATION_URL || 'http://notification:3005',
  profile: process.env.PROFILE_URL || 'http://profile:3006'
};

client.collectDefaultMetrics({ prefix: 'api_gateway_' });
const upstreamCounter = new client.Counter({
  name: 'gateway_upstream_requests_total',
  help: 'Gateway upstream requests',
  labelNames: ['target', 'status']
});

app.use(express.json());
app.use(morgan('combined'));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

async function proxy(target, path, req, res) {
  const response = await fetch(`${services[target]}${path}`, {
    method: req.method,
    headers: { 'content-type': 'application/json', authorization: req.headers.authorization || '' },
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body || {})
  });
  upstreamCounter.inc({ target, status: String(response.status) });
  const body = await response.text();
  res.status(response.status).type(response.headers.get('content-type') || 'application/json').send(body);
}

app.get('/health', (req, res) => res.json({ service: 'api-gateway', status: 'ok' }));
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

app.get('/api/products', (req, res, next) => proxy('product', '/products', req, res).catch(next));
app.post('/api/login', (req, res, next) => proxy('auth', '/login', req, res).catch(next));
app.get('/api/orders', (req, res, next) => proxy('order', '/orders', req, res).catch(next));
app.post('/api/orders', (req, res, next) => proxy('order', '/orders', req, res).catch(next));
app.post('/api/payments', (req, res, next) => proxy('payment', '/payments', req, res).catch(next));
app.post('/api/notifications', (req, res, next) => proxy('notification', '/notifications', req, res).catch(next));
app.get('/api/profiles/:id', (req, res, next) => proxy('profile', `/profiles/${req.params.id}`, req, res).catch(next));

app.use((err, req, res, next) => {
  console.error('[api-gateway]', err);
  res.status(502).json({ error: 'bad_gateway' });
});

app.listen(port, () => console.log(`api-gateway listening on ${port}`));
