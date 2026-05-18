const { createService } = require('../common/service');

createService({
  name: 'auth-service',
  port: 3001,
  endpoints: ['POST /login', 'GET /validate'],
  routes(app) {
    app.post('/login', (req, res) => {
      const { username = 'student' } = req.body || {};
      res.json({
        token: `demo-token-${username}`,
        user: username,
        expiresInSeconds: 3600
      });
    });

    app.get('/validate', (req, res) => {
      const authorized = Boolean(req.headers.authorization);
      res.status(authorized ? 200 : 401).json({ authorized });
    });
  }
});
