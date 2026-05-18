const { createService } = require('../common/service');

const profiles = new Map([
  ['demo-user', { id: 'demo-user', name: 'Demo Student', tier: 'standard' }]
]);

createService({
  name: 'profile-service',
  port: 3006,
  endpoints: ['GET /profiles/:id', 'PUT /profiles/:id'],
  routes(app) {
    app.get('/profiles/:id', (req, res) => {
      const profile = profiles.get(req.params.id);
      if (!profile) return res.status(404).json({ error: 'profile_not_found' });
      res.json(profile);
    });

    app.put('/profiles/:id', (req, res) => {
      const profile = { id: req.params.id, ...req.body };
      profiles.set(req.params.id, profile);
      res.json(profile);
    });
  }
});
