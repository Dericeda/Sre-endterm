# SLI and SLO Design

## Service Level Indicators

| SLI | Measurement | Prometheus Query |
| --- | --- | --- |
| Availability | Percentage of scrapeable service targets | `avg(up{job="microservices"}) * 100` |
| Latency | p95 request latency | `histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service))` |
| Error rate | 5xx responses divided by total requests | `sum(rate(http_requests_total{status=~"5.."}[5m])) by (service) / sum(rate(http_requests_total[5m])) by (service)` |
| Request success rate | 2xx and 3xx responses divided by total requests | `sum(rate(http_requests_total{status=~"2..|3.."}[5m])) / sum(rate(http_requests_total[5m]))` |

## Service Level Objectives

| SLO | Target |
| --- | --- |
| Availability | >= 99% |
| Latency | p95 <= 200 ms |
| Error rate | <= 1% |
| Request success rate | >= 99% |

## Error Budget

For a 30-day period, a 99% availability SLO allows about 7.2 hours of downtime.
If the budget is consumed early, feature releases should pause and reliability work should take priority.
