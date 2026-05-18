# Capacity Planning

## Baseline

| Component | Expected Load | Initial Replicas |
| --- | --- | --- |
| Gateway | All inbound API traffic | 2 |
| Auth | Login and token validation | 2 |
| Product | Read-heavy catalog traffic | 2 |
| Order | Write-heavy transactional traffic | 2 |
| Payment | CPU-sensitive payment simulation | 2 |
| Notification | Async notification queueing | 2 |
| PostgreSQL | Order persistence | 1 |
| Redis | Notification queue | 1 |

## Bottlenecks

- Order and Payment services are the highest priority scaling targets.
- PostgreSQL is the main stateful bottleneck.
- Gateway can become a chokepoint during traffic spikes.

## Scaling Strategy

- Horizontal scaling for stateless services with Docker Swarm replicas and Kubernetes HPA.
- Vertical scaling for PostgreSQL CPU, memory and disk IOPS.
- Add database indexes and connection pooling when order volume grows.
- Use Redis queue depth as an early signal for notification back pressure.

## Trigger Points

| Signal | Action |
| --- | --- |
| p95 latency > 200 ms for 10 minutes | Add replicas or inspect database |
| CPU > 65% for 5 minutes | HPA scales Order/Payment |
| Error rate > 1% | Trigger incident response |
| PostgreSQL CPU > 75% | Increase VM size or optimize queries |
