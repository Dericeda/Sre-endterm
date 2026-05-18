# End-to-End Implementation of Site Reliability Engineering Practices

**Project:** Multi-Orchestrated Microservices Infrastructure Using Docker Swarm, Kubernetes, Terraform and Ansible

**Git link:** Replace with your GitHub repository URL after pushing this project.

## Abstract

This project implements Site Reliability Engineering practices for a distributed microservices system.
The system includes six independent services, container orchestration with Docker Swarm and Kubernetes, infrastructure provisioning with Terraform, configuration automation with Ansible, and observability with Prometheus and Grafana.
The project also includes SLI/SLO design, incident simulation, postmortem analysis, automation and capacity planning.

## Objectives

1. Design and deploy a distributed microservices architecture with 6 services.
2. Implement deployment with Docker Compose, Docker Swarm and Kubernetes.
3. Provision infrastructure using Terraform.
4. Automate configuration and deployment using Ansible.
5. Define SLIs and SLOs.
6. Implement monitoring and alerting.
7. Simulate and resolve a production incident.
8. Conduct postmortem analysis.
9. Plan scaling and capacity improvements.

## System Overview

The application is a demo e-commerce system:

- Authentication Service: login and token validation.
- Product Service: product catalog.
- Order Service: order creation and storage in PostgreSQL.
- Payment Service: payment authorization simulation.
- Notification Service: notification queue using Redis.
- User Profile Service: user profile management.
- API Gateway: single entry point for frontend/API calls.
- Frontend: Nginx static UI.

## Architecture

User requests reach the Nginx frontend and API Gateway.
The gateway routes requests to the six microservices.
The Order Service persists data in PostgreSQL, while the Notification Service uses Redis.
Prometheus scrapes metrics from all services and Grafana visualizes system health.

## Docker Compose and Docker Swarm

Docker Compose is used for local deployment and testing.
The same compose file includes Swarm-compatible `deploy` sections with replicas and restart policies.

Main commands:

```bash
docker compose up --build
docker swarm init
docker stack deploy -c docker-compose.yml sreapp
```

## Kubernetes

Kubernetes manifests define Deployments, Services, ConfigMaps, readiness probes, liveness probes, resource requests, resource limits and HPAs.
Order and Payment services use HorizontalPodAutoscaler rules because they are the most resource-sensitive services.

## Terraform

Terraform defines a provider-neutral infrastructure plan and generates an Ansible inventory.
The local provider is used so the project can be validated without requiring paid cloud credentials.
In production, the same structure can be adapted to AWS, Azure, Google Cloud or Proxmox VM resources.

## Ansible

The Ansible playbook installs Docker, enables the Docker service, copies the application files and deploys the stack.
It also initializes Docker Swarm on the manager node and deploys the project as a Swarm stack.

## SLI and SLO Design

| SLI | Target |
| --- | --- |
| Availability | >= 99% |
| Latency | p95 <= 200 ms |
| Error rate | <= 1% |
| Request success rate | >= 99% |

Prometheus metrics include default Node.js runtime metrics and custom HTTP request counters and histograms.

## Monitoring and Alerting

Prometheus scrapes:

- API Gateway
- Auth Service
- Product Service
- Order Service
- Payment Service
- Notification Service
- Profile Service

Alerts:

- ServiceDown
- HighErrorRate
- HighLatency

Grafana is provisioned with a dashboard showing availability, request rate, error rate and p95 latency.

## Incident Simulation

Scenario: the Order Service receives an incorrect PostgreSQL connection string.

Impact:

- Order creation becomes unavailable.
- Other services remain operational.
- The system experiences partial degradation.

Detection:

- Prometheus sees failed readiness checks and 5xx responses.
- Error rate exceeds the 1% SLO.

Resolution:

- Correct `DATABASE_URL`.
- Restart the Order Service deployment.
- Confirm readiness and normalized metrics.

## Postmortem Summary

Root cause: invalid database configuration for the Order Service.

Preventive actions:

- Validate environment variables in CI.
- Use ConfigMaps or secrets with review process.
- Add smoke tests after deployment.
- Use canary deployment for critical services.

## Capacity Planning

Order and Payment services are the primary horizontal scaling targets.
PostgreSQL is the main stateful bottleneck and should be monitored for CPU, memory, IOPS and query latency.
Kubernetes HPA scales Order and Payment services when CPU utilization exceeds 65%.

## Results

The project demonstrates:

- Multi-orchestrated deployment.
- Infrastructure automation.
- Monitoring and alerting.
- Incident response and postmortem workflow.
- Capacity planning and scaling strategy.

## Conclusion

This implementation demonstrates a full SRE lifecycle for a distributed system.
It combines microservices, orchestration, infrastructure as code, configuration automation, observability, incident response and capacity planning into one reproducible project.
