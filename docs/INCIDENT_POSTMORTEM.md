# Incident Postmortem

## Summary

The Order Service became unavailable after an incorrect PostgreSQL connection string was deployed.
The service failed readiness checks, order creation returned errors through the API gateway, and the error rate exceeded the 1% SLO.

## Timeline

| Time | Event |
| --- | --- |
| 10:00 | Bad `DATABASE_URL` deployed to Order Service |
| 10:01 | Prometheus detected failed readiness and 5xx responses |
| 10:03 | `HighErrorRate` and `ServiceDown` alerts fired |
| 10:05 | Logs showed PostgreSQL connection failures |
| 10:08 | Configuration was corrected |
| 10:10 | Order Service restarted and readiness returned to healthy |
| 10:12 | Metrics normalized |

## Impact

- Order creation was unavailable.
- Product browsing, authentication, profile, payment and notification services remained available.
- User impact was partial degradation rather than full outage.

## Root Cause

The Order Service used an invalid database host in `DATABASE_URL`, so it could not connect to PostgreSQL.

## Detection

Prometheus detected the incident using:

- `up{job="microservices"} == 0`
- 5xx error rate above 1%
- Order Service readiness probe failures

## Resolution

The database connection string was corrected to `postgres://sre:sre@postgres:5432/sre`.
The Order Service deployment was restarted and passed readiness checks.

## Prevention

- Keep database configuration in Kubernetes ConfigMaps or secrets and review changes.
- Add CI validation for required environment variables.
- Run smoke tests after every deployment.
- Use canary rollout for Order and Payment services.
