const { createService } = require('../common/service');

const products = [
  { id: 'p1', name: 'SRE Handbook', price: 35 },
  { id: 'p2', name: 'Observability Kit', price: 120 },
  { id: 'p3', name: 'Incident Drill Pack', price: 60 }
];

createService({
  name: 'product-service',
  port: 3002,
  endpoints: ['GET /products', 'GET /products/:id'],
  routes(app) {
    app.get('/products', (req, res) => res.json(products));
    app.get('/products/:id', (req, res) => {
      const product = products.find((item) => item.id === req.params.id);
      if (!product) return res.status(404).json({ error: 'product_not_found' });
      res.json(product);
    });
  }
});
