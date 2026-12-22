# Local Food Explorer

**Discover India's Regional Food Within Your Budget.**

Local Food Explorer is a web-based platform that helps domestic travellers, students, and food enthusiasts discover authentic regional Indian dishes based on state, food category, and budget.

The project combines regional food discovery with a DevOps-based deployment environment using Docker, Docker Compose, Nginx, and GitHub Actions to ensure consistent application deployment and reliability.

---

## 1. Project Information

| Detail | Information |
|---|---|
| Project Name | Local Food Explorer |
| Team | Team 5 |
| Sprint | Sprint 1 |
| Version | v1.4 |
| Status | In Review |
| Stack | DevOps & Docker |
| Mentor | Anubhav Dixit |

## 2. Problem Statement

Domestic travellers often struggle to discover affordable and authentic regional food when visiting unfamiliar places.

Existing food platforms mainly focus on restaurant ratings and food delivery rather than helping users explore traditional regional dishes within a specific budget.

Local Food Explorer addresses this problem by providing a centralized platform for discovering Indian regional dishes with easy-to-use filtering options.

## 3. Key Features

- **Regional Dish Browsing:** Explore traditional dishes from different Indian states.
- **Dish Details:** View dish names, states, categories, descriptions, and estimated prices.
- **State Filtering:** Find dishes belonging to a particular state.
- **Category Filtering:** Explore dishes based on food categories.
- **Budget Filtering:** Discover dishes within a preferred price range.
- **Combined Filtering:** Apply multiple filters simultaneously.
- **Responsive Interface:** Access the platform through different screen sizes.
- **Docker Containerization:** Run frontend and backend services in isolated containers.
- **Automated CI Pipeline:** Validate code changes using GitHub Actions.
- **Health Checks and Logging:** Monitor application and service availability.
- **Deployment Rollback:** Restore a previously stable application version.

## 4. Technology Stack

### Frontend
- React.js
- Vite
- HTML
- CSS
- JavaScript
- Axios

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- PostgreSQL
- pg (node-postgres)

### DevOps and Deployment
- Docker
- Docker Compose
- Nginx
- GitHub Actions
- Git and GitHub

### Testing and Code Quality
- Vitest
- React Testing Library
- Supertest
- ESLint

## 5. System Architecture

The application follows a containerized architecture consisting of four main services.

```text
                 USER
                   |
                   v
              WEB BROWSER
                   |
                   v
                 NGINX
             Reverse Proxy
                   |
          +--------+--------+
          |                 |
          v                 v
       FRONTEND           BACKEND
     React + Vite      Node + Express
                            |
                            v
                       PostgreSQL
                            |
                            v
                     Docker Volume
```

### Application Services

| Service | Technology | Purpose |
|---|---|---|
| Frontend | React + Vite | Displays dishes and filtering options |
| Backend | Node.js + Express | Handles REST API requests |
| Database | PostgreSQL | Stores regional dish information |
| Reverse Proxy | Nginx | Routes frontend and API requests |

All four services are managed through Docker Compose.

## 6. Project Structure

The planned project structure is:

```text
local-food-explorer/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── tests/
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   └── init.sql
│
├── nginx/
│   └── nginx.conf
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 7. Getting Started

### Prerequisites

Make sure the following tools are installed:

- Git
- Docker Desktop
- Docker Compose

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
```

### Step 2: Navigate to the Project Directory

```bash
cd local-food-explorer
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Example:

```env
DB_HOST=database
DB_PORT=5432
DB_NAME=local_food
DB_USER=postgres
DB_PASSWORD=your_password
PORT=5000
```

Use your own local credentials. Never commit the actual `.env` file to GitHub.

### Step 4: Build and Start the Application

Run the following command:

```bash
docker compose up --build
```

This command will:

- Build frontend and backend Docker images.
- Create the Docker network.
- Create the persistent database volume.
- Start the PostgreSQL database.
- Start the backend service.
- Start the frontend service.
- Start the Nginx reverse proxy.
- Execute configured health checks.

### Step 5: Access the Application

Open your browser and visit:

```text
http://localhost
```

## 8. Docker Commands

| Command | Description |
|---|---|
| `docker compose up --build` | Build and start all services |
| `docker compose up -d` | Run services in background |
| `docker compose down` | Stop and remove containers |
| `docker compose ps` | Check running services |
| `docker compose logs` | View application logs |
| `docker compose logs -f` | Monitor live logs |
| `docker compose logs backend` | View backend logs |
| `docker compose logs database` | View database logs |
| `docker compose restart` | Restart services |

Note: Normal `docker compose down` preserves the named database volume. Avoid `docker compose down -v` unless you intentionally want to remove persistent database data.

## 9. CI/CD Pipeline

The project uses GitHub Actions to automate application validation and Docker image creation.

### Pipeline Triggers

- Push to the `main` branch.
- Pull requests targeting the `main` branch.

### Pipeline Stages

1. **Checkout:** Retrieve the latest source code.
2. **Environment Setup:** Configure Node.js, Docker, and PostgreSQL.
3. **Dependency Installation:** Install frontend and backend dependencies.
4. **Code Quality:** Run ESLint.
5. **Automated Testing:** Execute frontend and backend tests.
6. **Application Build:** Generate the production frontend build.
7. **Docker Image Build:** Build and tag Docker images.
8. **Compose Validation:** Validate Docker Compose configuration.
9. **Health Checks:** Verify application service availability.
10. **Image Publishing:** Publish validated images from successful `main` branch builds.

All required CI checks must pass before merging changes into `main`.

## 10. Health Checks and Monitoring

The application includes health checks to monitor service availability.

| Service | Health Check |
|---|---|
| Frontend | Verify frontend availability |
| Backend | `/api/health` |
| PostgreSQL | `pg_isready` |
| Nginx | Verify HTTP response |

### Expected Backend Health Response

```json
{
  "status": "healthy",
  "database": "connected"
}
```

Application and container logs can be accessed using Docker Compose commands.

## 11. Testing

The project uses the following testing tools:

- **Vitest:** Frontend and backend unit testing.
- **React Testing Library:** Frontend component testing.
- **Supertest:** Backend API testing.
- **ESLint:** Code quality validation.

Testing focuses on:

- Regional dish retrieval.
- State, category, and budget filtering.
- API response validation.
- Database connectivity.
- Application health checks.
- Docker service integration.

## 12. Security

The project follows basic security practices:

- Database credentials are stored in environment variables.
- `.env` files are excluded using `.gitignore`.
- `.env.example` contains placeholder values only.
- GitHub Actions secrets are used for sensitive CI configuration.
- PostgreSQL is accessible internally through the Docker network rather than directly exposed publicly.

## 13. Deployment and Rollback

Docker images are tagged using Git commit identifiers to maintain version history.

If a deployment fails:

1. Identify the previously stable Docker image.
2. Update the Docker Compose configuration to use that version.
3. Restart the affected services.
4. Verify application health.
5. Confirm PostgreSQL data remains preserved.

The rollback strategy targets restoration of the previous stable version within 10 minutes.

## 14. Project Scope

### In Scope

- Regional Indian food discovery.
- Dish information and estimated pricing.
- State, category, and budget filtering.
- React frontend and REST APIs.
- PostgreSQL integration.
- Docker and Docker Compose.
- Nginx reverse proxy.
- GitHub Actions CI pipeline.
- Health checks, logging, and rollback.

### Out of Scope

- Online food ordering.
- Payment integration.
- Live restaurant availability.
- AI-based recommendations.
- Kubernetes deployment.
- Real-time delivery tracking.

## 15. Project Goals

- Help users discover regional Indian dishes within their preferred budget.
- Make dish information accessible within three clicks.
- Ensure all application services start with one Docker Compose command.
- Automate testing and Docker image builds through GitHub Actions.
- Maintain application reliability through health checks and rollback procedures.

## 16. Future Improvements

Potential improvements beyond the current sprint scope:

- User reviews and ratings.
- Location-based food discovery.
- Multilingual dish descriptions.
- Personalized regional food suggestions.
- Restaurant and food-location integration.

## 17. Team Members

| Name | Role |
|---|---|
| Dodla Bhanu Teja | Frontend Development |
| Vikram Sai Thota | Testing and doc |
| Nukabatni Herald Keerthana |  Backend & Database Development |

**Mentor:** Anubhav Dixit

---

**Local Food Explorer**

*Discover the taste of India, one region at a time.*