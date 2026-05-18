const { createService } = require('../common/service');

createService({
  name: 'payment-service',
  port: 3004,
  endpoints: ['POST /payments'],
  routes(app) {
    app.post('/payments', (req, res) => {
      const amount = Number(req.body?.amount || 0);
      if (amount <= 0) return res.status(400).json({ error: 'invalid_amount' });
      res.json({
        paymentId: `pay_${Date.now()}`,
        status: 'authorized',
        amount
      });
    });
  }
});
