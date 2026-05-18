# End Term SRE Project

End-to-end Site Reliability Engineering implementation for a distributed microservices system.

## Components

- 6 microservices: auth, product, order, payment, notification, profile
- API gateway and Nginx frontend
- PostgreSQL and Redis
- Docker Compose and Docker Swarm deployment
- Kubernetes manifests with probes, resource limits and HPA
- Terraform VM provisioning example
- Ansible configuration and deployment automation
- Prometheus metrics, alert rules and Grafana dashboard
- Incident simulation and postmortem documentation

## Quick Start

```bash
npm install
docker compose up --build
```

Open:

- Frontend: http://localhost:8080
- API Gateway: http://localhost:3000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

## Docker Swarm

```bash
docker swarm init
docker stack deploy -c docker-compose.yml sreapp
docker stack services sreapp
```

## Kubernetes

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/
kubectl get all -n sre-demo
```

## Validation

```bash
npm run validate
```
