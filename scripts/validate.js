const fs = require('fs');
const path = require('path');

const requiredPaths = [
  'docker-compose.yml',
  'Dockerfile',
  'services/auth/index.js',
  'services/product/index.js',
  'services/order/index.js',
  'services/payment/index.js',
  'services/notification/index.js',
  'services/profile/index.js',
  'gateway/index.js',
  'k8s/namespace.yaml',
  'k8s/microservices.yaml',
  'terraform/main.tf',
  'ansible/playbook.yml',
  'monitoring/prometheus.yml',
  'monitoring/alerts.yml',
  'docs/INCIDENT_POSTMORTEM.md',
  'docs/CAPACITY_PLANNING.md'
];

let failed = false;

for (const item of requiredPaths) {
  const fullPath = path.join(process.cwd(), item);
  if (!fs.existsSync(fullPath)) {
    console.error(`Missing required file: ${item}`);
    failed = true;
  }
}

const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
for (const dependency of ['express', 'prom-client', 'pg', 'ioredis']) {
  if (!packageJson.dependencies[dependency]) {
    console.error(`Missing dependency: ${dependency}`);
    failed = true;
  }
}

const compose = fs.readFileSync('docker-compose.yml', 'utf8');
for (const service of ['auth', 'product', 'order', 'payment', 'notification', 'profile', 'prometheus', 'grafana']) {
  if (!compose.includes(`${service}:`)) {
    console.error(`docker-compose.yml missing service: ${service}`);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log('SRE project validation passed.');
