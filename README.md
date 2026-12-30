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

### Step 3: Install PostgreSQL and create the project database

Install PostgreSQL for Windows from [the official PostgreSQL downloads page](https://www.postgresql.org/download/windows/), and make sure its `bin` folder (which contains `psql`) is on your `PATH`. Start the PostgreSQL Windows service.

In PowerShell, create the application database (replace `postgres` with your PostgreSQL administrator username if needed; `psql` will prompt for its password):

```powershell
psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE local_food;"
```

The database name is `local_food`. PostgreSQL must be running locally on port `5432`.

### Step 4: Configure the backend

This checkout currently contains no frontend, Docker Compose file, or Nginx configuration. The backend and database steps below can be run independently; the full multi-container startup commands in the Docker section require those other project components.

Copy the placeholder environment file and edit the project-root `.env` with your local PostgreSQL credentials:

```powershell
Copy-Item .env.example .env
```

Required settings:

| Variable | Purpose | Example |
|---|---|---|
| `DATABASE_URL` | Optional PostgreSQL connection URL; when set, it takes precedence over the `DB_*` values | `postgresql://postgres:password@localhost:5432/local_food` |
| `DB_HOST` | PostgreSQL server host | `localhost` |
| `DB_PORT` | PostgreSQL server port | `5432` |
| `DB_NAME` | Project database | `local_food` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | Password for that user; an empty value is allowed only if PostgreSQL authentication permits it | Set locally |
| `PORT` | Express HTTP port (defaults to `5000`) | `5000` |
| `JWT_SECRET` | Secret used to sign API tokens; use a random value of at least 32 bytes | Set locally |
| `JWT_EXPIRES_IN` | JWT lifetime accepted by the `jsonwebtoken` library (defaults to `1h`) | `1h` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | SMTP server and sender used by password-reset emails | Set locally |
| `SMTP_SECURE` | Use implicit TLS for SMTP (typically port 465) | `false` |
| `PASSWORD_RESET_URL` | Optional HTTPS frontend URL where users enter the emailed reset token | Set locally |

Set either `DATABASE_URL` or all `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` values. Keep `.env` private; it is ignored by Git. Never put credentials in frontend code or commit them.

Set `JWT_SECRET` and `JWT_EXPIRES_IN` in the project-root `.env` for Docker Compose. When running the backend directly, they can instead be set in `backend/.env` (copy `backend/.env.example`). Generate a secret locally with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`; the application requires at least 32 bytes and will not start without it.

### Step 5: Create tables and install backend dependencies

From the project root, apply the repeatable schema script:

```powershell
psql -h localhost -p 5432 -U postgres -d local_food -v ON_ERROR_STOP=1 -f .\database\schema.sql
```

Install the backend packages:

```powershell
Set-Location .\backend
npm ci
```

The schema creates `states`, `categories`, and `dishes` with foreign keys, uniqueness rules, non-empty text checks, and a non-negative estimated price constraint.

From the `backend` folder, the equivalent npm commands apply the schema and insert the repeatable sample dataset:

```powershell
npm run db:migrate
npm run db:seed
```

The seed script inserts 10 traditional dishes across Andhra Pradesh, Tamil Nadu, Karnataka, Telangana, and Kerala. It uses PostgreSQL upserts, so rerunning it updates seeded descriptions and prices without creating duplicates. Seed data is development/test data and is not live production data.

### Step 6: Check the database and start the API

Run these commands from the `backend` folder:

```powershell
npm run db:check
npm start
```

The API starts only after it can connect to PostgreSQL. Verify the health endpoint from another PowerShell window:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

Expected response:

```json
{"status":"healthy","database":"connected"}
```

Dish endpoints are `GET /api/dishes` and `GET /api/dishes/:id`. The list accepts optional `state`, `category`, `minPrice`, and `maxPrice` filters, which can be combined; for example:

```powershell
Invoke-RestMethod "http://localhost:5000/api/dishes?state=Tamil%20Nadu&category=Breakfast&maxPrice=100"
Invoke-RestMethod http://localhost:5000/api/dishes/1
```

The API returns an empty list until the project adds real dish records.

### Dish ratings and reviews

Ratings are integers from 1 to 5. Each authenticated user can submit one rating/review per dish; a review comment is optional and limited to 2000 characters. Users can update or delete only their own review. Review listing and average ratings are public.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/dishes/:dishId/reviews` | Submit a rating and optional review (Bearer token required) |
| `GET` | `/api/dishes/:dishId/reviews` | List a dish's reviews |
| `GET` | `/api/dishes/:dishId/ratings` | Retrieve average rating and review count |
| `GET` | `/api/reviews/:reviewId` | Retrieve one review |
| `PATCH` | `/api/reviews/:reviewId` | Update the owner's rating and/or review (Bearer token required) |
| `DELETE` | `/api/reviews/:reviewId` | Delete the owner's review (Bearer token required) |

Example request:

```json
{
  "rating": 5,
  "review": "Fresh, flavorful, and worth trying."
}
```

Duplicate ratings return HTTP 409; invalid IDs or rating/review input return HTTP 400. Updates and deletes from anyone other than the review owner return HTTP 404. The rating endpoint returns `average_rating` (rounded to two decimal places, or `null` with no reviews) and `review_count`.

To run the Postman checks against a development/test database, start the API and import [`postman/dish-ratings-reviews.postman_collection.json`](./postman/dish-ratings-reviews.postman_collection.json). Set `baseUrl` and `dishId` in the collection variables, then run the full collection in order. It registers two unique test accounts (which remain in the database) and checks create, duplicate rejection, list/detail retrieval, average calculation, validation, ownership, update, and delete behavior.

### Authentication endpoints

Register with `POST /api/auth/register`:

```json
{
  "name": "Alex Doe",
  "email": "alex@example.com",
  "password": "StrongPass1"
}
```

Registration returns HTTP 201 and a safe user object. Passwords must be at least 8 characters and contain uppercase and lowercase letters and a number. Existing email addresses return HTTP 409.

Example registration response:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Alex Doe",
    "email": "alex@example.com",
    "role": "user",
    "created_at": "2026-12-29T00:00:00.000Z"
  }
}
```

Log in with `POST /api/auth/login`:

```json
{
  "email": "alex@example.com",
  "password": "StrongPass1"
}
```

A successful HTTP 200 response contains a `token` and safe `user` object:

```json
{
  "success": true,
  "data": {
    "token": "<signed-jwt>",
    "user": {
      "id": 1,
      "name": "Alex Doe",
      "email": "alex@example.com",
      "role": "user"
    }
  }
}
```

Invalid email/password combinations return the same HTTP 401 response.

Send the token as `Authorization: Bearer <token>` to protected endpoints. `GET /api/auth/me` validates the active server-side session and returns the authenticated user; missing, invalid, expired, or logged-out tokens return HTTP 401. `POST /api/auth/logout` revokes the current session.

Request a password-reset email with `POST /api/auth/password-reset` and `{ "email": "alex@example.com" }`. The API returns the same generic response whether or not an account exists. Configure the SMTP settings above before using this endpoint. The emailed token expires after 30 minutes and is single-use; complete the reset with `POST /api/auth/password-reset/confirm` and `{ "token": "<emailed-token>", "password": "NewStrongPass2" }`. Set `PASSWORD_RESET_URL` to an HTTPS frontend page if one is available; otherwise the email includes the token and API instructions. Resetting a password revokes all active login sessions for that account.

Users may view and update their own profile using `GET /api/users/profile` and `PATCH /api/users/profile` with `{ "name": "Alex Smith" }`. Other fields, including email and role, cannot be changed through this endpoint. `GET /api/users` is restricted to administrators and returns safe user details only. New accounts always receive the `user` role. Promote a trusted account manually in PostgreSQL with `UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';`; administrator privileges take effect on the next authenticated request.

After updating the schema, run `npm run db:migrate` from `backend`; it adds the users, roles, login-session, password-reset, and dish-review tables without dropping or recreating existing tables or records.

### Step 7: Run automated backend tests

From the `backend` folder:

```powershell
npm test
```

The tests use a stub database and do not read, write, or delete production database data. `npm run db:check` separately verifies an actual PostgreSQL connection.

Validation on this checkout:

- Backend Vitest suite: 65 tests passed.
- Postman collection: 18 ordered requests validated as JSON.
- Live Postman/API and PostgreSQL migration checks were not run here because Postman/Newman and PostgreSQL/Docker tools are unavailable in this environment. Import the collection above and run it against a local test database to perform those checks.

### Common PostgreSQL connection errors

- **`ECONNREFUSED`**: Start the PostgreSQL Windows service and confirm `DB_HOST` and `DB_PORT`.
- **`28P01` / password authentication failed**: Check `DB_USER` and `DB_PASSWORD` in the local `.env`.
- **`3D000` / database does not exist**: Create `local_food` using the command above.
- **`psql is not recognized`**: Add the PostgreSQL installation's `bin` directory to `PATH`, then open a new PowerShell window.
- **Missing environment-variable error**: Create the project-root `.env` from `.env.example` and fill in the required settings.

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

*Discover the taste of India, one region at a time.* ....