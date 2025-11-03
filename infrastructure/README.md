# Infrastructure Configuration

This directory contains Docker and Kubernetes configurations for the microservices application.

## Docker

### Dockerfiles
- `docker/auth-service/Dockerfile` - Multi-stage build for auth service
- `docker/tasks-service/Dockerfile` - Multi-stage build for tasks service
- `docker/frontend/Dockerfile` - Multi-stage build for frontend with nginx

### PostgreSQL Initialization
- `docker/postgres/auth-init.sql` - Auth database initialization script
- `docker/postgres/tasks-init.sql` - Tasks database initialization script

## Docker Compose

The root `docker-compose.yml` file orchestrates:
- PostgreSQL Auth DB (port 5432)
- PostgreSQL Tasks DB (port 5433)

### Usage

```bash
# Start databases
npm run db:up

# Stop databases
npm run db:down

# View logs
npm run docker:logs

# Clean up (remove volumes)
npm run docker:clean
```

## Kubernetes (Optional)

Kubernetes configurations for production deployment are located in the `kubernetes/` directory.

