const Redis = require('ioredis');
const { createService } = require('../common/service');

const redis = new Redis(process.env.REDIS_URL || 'redis://redis:6379', {
  lazyConnect: true,
  maxRetriesPerRequest: 1
});
const memoryNotifications = [];

createService({
  name: 'notification-service',
  port: 3005,
  endpoints: ['POST /notifications'],
  readiness: async () => {
    if (redis.status !== 'ready') await redis.connect();
    await redis.ping();
  },
  routes(app) {
    app.post('/notifications', async (req, res, next) => {
      try {
        if (redis.status !== 'ready') await redis.connect();
        const message = req.body?.message || 'Order created';
        await redis.lpush('notifications', JSON.stringify({ message, createdAt: new Date().toISOString() }));
        res.status(202).json({ queued: true, message });
      } catch (error) {
        const message = req.body?.message || 'Order created';
        memoryNotifications.unshift({ message, createdAt: new Date().toISOString() });
        res.status(202).json({ queued: true, message, storage: 'memory-fallback' });
      }
    });
  }
});
