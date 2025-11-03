# Task Management Microservices Application

A microservices-based task management application built with NestJS backend services and a React frontend. The application features separate services for authentication and task management, connected through JWT-based authentication.

## 🏗️ Architecture

- **Auth Service** (Port 3001): Handles user authentication, registration, JWT token generation and refresh
- **Tasks Service** (Port 3002): Manages task CRUD operations with filtering, pagination, and sorting
- **Frontend** (Port 3000): React application with RTK Query for API requests and Context API for auth state

## 📁 Project Structure

```
task-management-microservices/
├── services/
│   ├── auth-service/          # Authentication microservice (NestJS)
│   └── tasks-service/         # Tasks management microservice (NestJS)
├── frontend/                  # React frontend application (Vite + TypeScript)
├── infrastructure/            # Docker & Kubernetes configs
│   └── docker/               # Dockerfiles and Docker Compose configs
├── shared/                    # Shared code across services
├── docs/                      # Documentation
└── scripts/                   # Utility scripts
```

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 20.0.0 (LTS recommended)
  ```bash
  node --version  # Should be >= 20.0.0
  ```
- **npm** >= 10.0.0
  ```bash
  npm --version  # Should be >= 10.0.0
  ```
- **Docker & Docker Compose** (for running PostgreSQL databases)
  ```bash
  docker --version
  docker-compose --version
  ```

> **Note**: You can use `nvm` (Node Version Manager) to manage Node.js versions. The project includes a `.nvmrc` file.

### Step-by-Step Setup

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd architect-challenge-1
```

#### 2. Install Dependencies

Install dependencies for all services and the frontend:

```bash
npm run install:all
```

This command will:
- Install root dependencies
- Install auth-service dependencies
- Install tasks-service dependencies
- Install frontend dependencies

#### 3. Setup Environment Variables

Create `.env` files for each service by copying the example files:

```bash
# Copy environment example files
cp services/auth-service/.env.example services/auth-service/.env
cp services/tasks-service/.env.example services/tasks-service/.env
cp frontend/.env.example frontend/.env
```

#### 4. Configure Environment Variables

Edit each `.env` file with your configuration:

**`services/auth-service/.env`:**
```env
# Server Configuration
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Database Configuration
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=auth_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=1h
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRATION=7d

# Swagger (Optional)
SWAGGER_ENABLED=true
```

**`services/tasks-service/.env`:**
```env
# Server Configuration
PORT=3002
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Database Configuration
DATABASE_HOST=localhost
DATABASE_PORT=5433
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=tasks_db

# JWT Configuration (Must match auth-service JWT_SECRET)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Swagger (Optional)
SWAGGER_ENABLED=true
```

**`frontend/.env`:**
```env
# API Service URLs
REACT_APP_AUTH_SERVICE_URL=http://localhost:3001
REACT_APP_TASKS_SERVICE_URL=http://localhost:3002
REACT_APP_API_GATEWAY_URL=http://localhost:3000
```

> **Important**: Make sure `JWT_SECRET` in `tasks-service/.env` matches the one in `auth-service/.env` for token validation to work correctly.

#### 5. Start PostgreSQL Databases

Start the PostgreSQL containers using Docker Compose:

```bash
npm run db:up
```

This will start two PostgreSQL databases:
- **Auth DB**: Running on port `5432`
- **Tasks DB**: Running on port `5433`

Verify databases are running:
```bash
docker ps | grep postgres
```

You should see two containers:
- `task-management-auth-db`
- `task-management-tasks-db`

#### 6. Run Database Migrations

Run migrations to create the database tables:

**Auth Service Migrations:**
```bash
cd services/auth-service
npm run migration:run
cd ../..
```

**Tasks Service Migrations:**
```bash
cd services/tasks-service
npm run migration:run
cd ../..
```

#### 7. Start Development Servers

Start all services in development mode:

```bash
npm run dev
```

This will concurrently start:
- **Auth Service** on `http://localhost:3001`
- **Tasks Service** on `http://localhost:3002`
- **Frontend** on `http://localhost:3000`

> **Note**: The first startup may take a moment as services compile. Check the console output for any errors.

#### 8. Access the Application

- **Frontend**: Open [http://localhost:3000](http://localhost:3000) in your browser
- **Auth Service API Docs**: [http://localhost:3001/api](http://localhost:3001/api) (if Swagger is enabled)
- **Tasks Service API Docs**: [http://localhost:3002/api](http://localhost:3002/api) (if Swagger is enabled)

### Quick Start Commands

```bash
# Check and free ports 3000, 3001, 3002 (kills processes if needed)
npm run check-ports

# Install all dependencies
npm run install:all

# Start databases only
npm run db:up

# Start all services (databases must be running)
npm run dev

# Stop databases
npm run db:down

# Stop everything (including databases)
npm run docker:down
```

## 📝 Available Scripts

### Development

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all services concurrently (auth, tasks, frontend) |
| `npm run dev:auth` | Start only the auth service |
| `npm run dev:tasks` | Start only the tasks service |
| `npm run dev:frontend` | Start only the frontend application |

### Database & Docker

| Command | Description |
|---------|-------------|
| `npm run check-ports` | Check and free ports 3000, 3001, 3002 (kills processes if needed) |
| `npm run db:up` | Start PostgreSQL databases only |
| `npm run db:down` | Stop PostgreSQL databases |
| `npm run docker:up` | Start all Docker containers |
| `npm run docker:down` | Stop all Docker containers |
| `npm run docker:logs` | View Docker container logs |
| `npm run docker:clean` | Stop containers and remove volumes (⚠️ deletes data) |

### Building for Production

| Command | Description |
|---------|-------------|
| `npm run build:all` | Build all services for production |
| `npm run build:auth` | Build auth service only |
| `npm run build:tasks` | Build tasks service only |
| `npm run build:frontend` | Build frontend for production |

### Testing

| Command | Description |
|---------|-------------|
| `npm run test:all` | Run all tests across all services |
| `npm run test:auth` | Run auth service tests |
| `npm run test:tasks` | Run tasks service tests |
| `npm run test:frontend` | Run frontend unit tests |
| `npm run test:auth:cov` | Run auth tests with coverage report |
| `npm run test:tasks:cov` | Run tasks tests with coverage report |
| `npm run test:frontend:cov` | Run frontend unit tests with coverage |
| `npm run test:e2e` | Run frontend E2E tests (headless) |
| `npm run test:e2e:open` | Open Cypress Test Runner (interactive) |
| `npm run test:e2e:headed` | Run frontend E2E tests with browser visible |

### Database Migrations

**Auth Service:**
```bash
cd services/auth-service
npm run migration:generate -- -n MigrationName  # Generate new migration
npm run migration:run                            # Run pending migrations
npm run migration:revert                         # Revert last migration
```

**Tasks Service:**
```bash
cd services/tasks-service
npm run migration:generate -- -n MigrationName  # Generate new migration
npm run migration:run                            # Run pending migrations
npm run migration:revert                         # Revert last migration
```

### Linting & Code Quality

| Command | Description |
|---------|-------------|
| `npm run lint:all` | Lint all services |
| `npm run lint:auth` | Lint auth service |
| `npm run lint:tasks` | Lint tasks service |
| `npm run lint:frontend` | Lint frontend application |

## 🔧 Environment Variables

### Auth Service (`services/auth-service/.env`)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `3001` | No |
| `NODE_ENV` | Environment (development/production) | `development` | No |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` | No |
| `DATABASE_HOST` | PostgreSQL host | `localhost` | Yes |
| `DATABASE_PORT` | PostgreSQL port | `5432` | Yes |
| `DATABASE_USER` | PostgreSQL username | `postgres` | Yes |
| `DATABASE_PASSWORD` | PostgreSQL password | `postgres` | Yes |
| `DATABASE_NAME` | Database name | `auth_db` | Yes |
| `JWT_SECRET` | Secret for signing JWT tokens | - | **Yes** |
| `JWT_EXPIRATION` | Access token expiration time | `1h` | No |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | - | **Yes** |
| `JWT_REFRESH_EXPIRATION` | Refresh token expiration time | `7d` | No |
| `SWAGGER_ENABLED` | Enable Swagger API docs | `true` | No |

### Tasks Service (`services/tasks-service/.env`)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port | `3002` | No |
| `NODE_ENV` | Environment (development/production) | `development` | No |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` | No |
| `DATABASE_HOST` | PostgreSQL host | `localhost` | Yes |
| `DATABASE_PORT` | PostgreSQL port | `5433` | Yes |
| `DATABASE_USER` | PostgreSQL username | `postgres` | Yes |
| `DATABASE_PASSWORD` | PostgreSQL password | `postgres` | Yes |
| `DATABASE_NAME` | Database name | `tasks_db` | Yes |
| `JWT_SECRET` | Must match auth-service JWT_SECRET | - | **Yes** |
| `SWAGGER_ENABLED` | Enable Swagger API docs | `true` | No |

> **⚠️ Important**: `JWT_SECRET` in tasks-service must match the `JWT_SECRET` in auth-service for token validation to work.

### Frontend (`frontend/.env`)

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `REACT_APP_AUTH_SERVICE_URL` | Auth service base URL | `http://localhost:3001` | No |
| `REACT_APP_TASKS_SERVICE_URL` | Tasks service base URL | `http://localhost:3002` | No |
| `REACT_APP_API_GATEWAY_URL` | API Gateway URL (if used) | `http://localhost:3000` | No |

> **Note**: In Vite, environment variables must be prefixed with `VITE_` instead of `REACT_APP_`. Update the frontend code if needed.

## 🗄️ Database

The application uses two separate PostgreSQL databases:

- **Auth Database** (`auth_db`): Port `5432`
  - Stores user accounts and authentication data
  - Managed by `auth-service`

- **Tasks Database** (`tasks_db`): Port `5433`
  - Stores tasks and task-related data
  - Managed by `tasks-service`

### Database Management

**Using Docker Compose (Recommended):**
```bash
# Start databases
npm run db:up

# Stop databases
npm run db:down

# View database logs
docker logs task-management-auth-db
docker logs task-management-tasks-db
```

**Manual PostgreSQL Connection:**
```bash
# Connect to Auth DB
psql -h localhost -p 5432 -U postgres -d auth_db

# Connect to Tasks DB
psql -h localhost -p 5433 -U postgres -d tasks_db
```

**Default Credentials:**
- Username: `postgres`
- Password: `postgres`

> **⚠️ Security Note**: Change default passwords in production!

### Running Migrations

Database migrations are managed via TypeORM. Migrations are located in:
- `services/auth-service/src/database/migrations/`
- `services/tasks-service/src/database/migrations/`

**Run migrations:**
```bash
# Auth service
cd services/auth-service
npm run migration:run

# Tasks service
cd services/tasks-service
npm run migration:run
```

**Generate new migration:**
```bash
# Auth service
cd services/auth-service
npm run migration:generate -- -n YourMigrationName

# Tasks service
cd services/tasks-service
npm run migration:generate -- -n YourMigrationName
```

## 📚 API Documentation

Once the services are running, API documentation is available via Swagger:

- **Auth Service**: [http://localhost:3001/api](http://localhost:3001/api)
- **Tasks Service**: [http://localhost:3002/api](http://localhost:3002/api)

You can interact with the APIs directly through the Swagger UI.

### API Endpoints Overview

**Auth Service:**
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get tokens
- `POST /auth/refresh` - Refresh access token
- `GET /auth/profile` - Get current user profile (protected)

**Tasks Service:**
- `GET /tasks` - Get all tasks (with filtering, pagination, sorting)
- `GET /tasks/:id` - Get task by ID
- `POST /tasks` - Create a new task
- `PATCH /tasks/:id` - Update a task
- `PATCH /tasks/:id/status` - Update task status
- `DELETE /tasks/:id` - Delete a task

All task endpoints require authentication (JWT Bearer token).

## 🧪 Testing

Each service includes comprehensive unit and integration tests with a minimum coverage target of 80%.

**Run tests:**
```bash
# All tests
npm run test:all

# With coverage
npm run test:auth:cov
npm run test:tasks:cov
npm run test:frontend:cov
```

## 📚 Additional Documentation

- [Project Structure](./docs/PROJECT_STRUCTURE.md) - Detailed project organization
- [Code Style Guide](./.cursor/docs/code-style.md) - Coding standards and conventions
- [Test Cases](./docs/TEST_CASES.md) - Testing scenarios and requirements

## 🛠️ Technology Stack

### Backend Services (NestJS)
- **Framework**: NestJS 11+
- **Language**: TypeScript (strict mode)
- **Database**: PostgreSQL 15 with TypeORM
- **Authentication**: JWT with Passport.js
- **Validation**: class-validator & class-transformer
- **API Documentation**: Swagger/OpenAPI
- **Testing**: Jest

### Frontend (React)
- **Framework**: React 18+ with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **State Management**: 
  - RTK Query (for API requests)
  - React Context API (for auth state)
- **HTTP Client**: Axios (via RTK Query)
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Yup validation
- **Testing**: Jest + React Testing Library

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL 15 (Alpine)
- **Node.js**: LTS version (>= 20.0.0)

## 🐛 Troubleshooting

### Common Issues

**1. Port already in use**
```bash
# Check what's using the port
lsof -i :3001  # or 3002, 3000, 5432, 5433
# Kill the process or change ports in .env files
```

**2. Database connection errors**
- Ensure Docker containers are running: `docker ps`
- Check database credentials in `.env` files
- Verify database ports (5432 for auth, 5433 for tasks)

**3. JWT validation fails**
- Ensure `JWT_SECRET` matches between auth-service and tasks-service
- Check token expiration settings

**4. Migration errors**
- Ensure databases are running
- Check database credentials
- Verify migration files are present

**5. Frontend can't connect to services**
- Verify service URLs in `frontend/.env`
- Check CORS settings in backend services
- Ensure backend services are running

**6. Node version issues**
```bash
# Use nvm to switch to correct Node version
nvm use
# Or install if missing
nvm install 20
```

### Clean Installation

If you encounter persistent issues, try a clean installation:

```bash
# Stop all containers
npm run docker:clean

# Remove node_modules and package-locks
rm -rf node_modules package-lock.json
rm -rf services/*/node_modules services/*/package-lock.json
rm -rf frontend/node_modules frontend/package-lock.json

# Reinstall everything
npm run install:all

# Start fresh
npm run db:up
# Wait for databases to be ready, then run migrations
npm run dev
```

## 🚀 Deployment

For production deployment:

1. **Update environment variables** with production values
2. **Change default passwords** for databases and JWT secrets
3. **Set `NODE_ENV=production`** in all services
4. **Build all services**: `npm run build:all`
5. **Use Docker Compose** or Kubernetes for orchestration
6. **Enable HTTPS** for all services
7. **Configure reverse proxy** (nginx) if needed
8. **Set up monitoring and logging**

See `infrastructure/` directory for Docker and Kubernetes configurations.

## 📄 License

ISC

## 👥 Contributors

See contributors list.

---

**Last Updated**: November 2025  
**Version**: 1.0.0

