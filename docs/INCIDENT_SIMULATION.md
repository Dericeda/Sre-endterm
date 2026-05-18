# Incident Simulation Runbook

## Docker Compose

Introduce failure:

```bash
docker compose stop postgres
```

Expected result:

- Order Service readiness fails.
- Order creation returns errors.
- Prometheus `ServiceDown` or `HighErrorRate` alert fires.

Recover:

```bash
docker compose start postgres
docker compose restart order
```

## Kubernetes

Introduce failure:

```bash
kubectl -n sre-demo set env deployment/order DATABASE_URL=postgres://bad:bad@wrong-host:5432/sre
```

Recover:

```bash
kubectl -n sre-demo set env deployment/order DATABASE_URL=postgres://sre:sre@postgres:5432/sre
kubectl -n sre-demo rollout restart deployment/order
```
