Nukabatni Herald Keerthana: # Local Food Explorer – Product Requirements Document (PRD)


## 1. Document Info


**Project Name:** Local Food Explorer
**Team:** Team 5
**Sprint:** Sprint 1
**Stack:** DevOps & Docker
**Authors:** Dodla Bhanu Teja, Vikram Sai Thota, Nukabatni Herald Keerthana
**Mentor:** Anubhav Dixit
**Version:** v1.4
**Status:** In review
**Date:** 21-12-2026


---


## 2. Overview and Background


Domestic travellers often struggle to discover affordable and authentic regional food when visiting unfamiliar places. Existing food platforms mainly focus on restaurants, ratings and food delivery rather than regional dishes and budget-based discovery.


Local Food Explorer aims to provide a centralized platform where users can explore traditional Indian dishes based on state, category and budget.


The new addition is a containerized deployment environment using Docker, Docker Compose, Nginx and GitHub Actions to improve deployment consistency, automation and application reliability.


---


## 3. Target Users


### User 1: Budget-Conscious Domestic Travellers


**Who:** Travellers who want to explore affordable regional food.
**Current behaviour:** Search through Google, social media and travel blogs.
**Pain points:** Difficulty finding authentic dishes within their budget and comparing regional food options.


### User 2: Regional Food Enthusiasts


**Who:** Students and food enthusiasts interested in traditional Indian cuisine.
**Current behaviour:** Discover dishes through videos, blogs and social media.
**Pain points:** Regional dish information is scattered across multiple platforms.


---


## 4. Goals and Success Measures


### G1: Regional Food Discovery and Accessibility


**Measure 1:** Number of users who successfully discover a regional dish.
**Target:** At least 8 out of 10 test users should find a dish from their preferred state within 1 minute.


**Measure 2:** Successful retrieval and display of dish details.
**Target:** At least 9 out of 10 test users should access the required dish information within 3 clicks.


### G2: Accurate Budget-Based Food Filtering


**Measure:** Accuracy of state, category and budget filters.
**Target:** All predefined filter test cases should return correct matching dishes.


### G3: Consistent Docker-Based Deployment


**Measure:** Application startup using Docker Compose.
**Target:** All application services should start successfully using a single docker compose up --build command.


### G4: DevOps Reliability and Automation


**Measure 1:** CI pipeline execution.
**Target:** The CI pipeline should automatically execute on every push to main and pull request targeting main. All required checks must pass before merging.


**Measure 2:** Service health and reliability.
**Target:** All application services should pass their configured health checks during integration testing.


**Measure 3:** Deployment rollback.
**Target:** The previous stable application version should be restored within 10 minutes during a rollback drill.


---


## 5. Features and Requirements


| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| F1 | Regional Dish Browsing | Display regional Indian dishes for users to explore. | Must |
| F2 | Dish Details | Display dish name, state, category, description and estimated price. | Must |
| F3 | Food Filtering | Filter dishes by state, category and budget. | Must |
| F4 | Docker Containerization | Containerize the frontend and backend applications. | Must |
| F5 | Docker Compose and Nginx | Run all services together and route application requests through Nginx. | Must |
| F6 | CI Pipeline | Automate testing, application builds and Docker image creation using GitHub Actions. | Must |
| F7 | Health Checks and Logging | Monitor service availability and application logs. | Should |
| F8 | Deployment Rollback | Restore a previous stable Docker image version if deployment fails. | Should |


---


## 6. User Stories and Acceptance Criteria


### F1: Regional Dish Browsing


**User Story:**


As a traveller, I want to browse regional dishes so that I can discover traditional foods from different Indian states.


**Acceptance Criteria:**


The homepage displays available regional dishes.
Each dish card displays its name, state and estimated price.
The user can select a dish to view its details.


### F2: Dish Details


**User Story:**


As a food enthusiast, I want to view detailed information about a dish so that I can understand its regional significance and affordability.


**Acceptance Criteria:**


The dish details page displays the dish name, state, category, description and estimated price.
Selecting a valid dish opens its corresponding details.
An appropriate message is displayed when a dish is unavailable.


### F3: Food Filtering


**User Story:**


As a budget-conscious traveller, I want to filter dishes by state, category and budget so that I can find suitable food options.


**Acceptance Criteria:**


Selecting a state displays dishes belonging to that state.
Selecting a category displays dishes belonging to that category.
Selecting a budget displays dishes within the specified price range.
Combined filters return only matching dishes.
Clearing filters restores the complete dish list.


### F4: Docker Containerization


**User Story:**


As a developer, I want the frontend and backend to run inside Docker containers so that the application works consistently across development environments.


**Acceptance Criteria:**


The frontend Docker image builds successfully.
The backend Docker image builds successfully.
Both containers start without dependency-related errors.
The application remains accessible through the configured ports.


### F5: Docker Compose and Nginx


**User Story:**


As a developer, I want to start all application services using Docker Compose so that I can run the complete application with one command.


**Acceptance Criteria:**


Running docker compose up --build starts all required services.
Nginx serves the frontend application through the frontend service.
Nginx forwards API requests to the backend.
The backend successfully communicates with PostgreSQL.


### F6: CI Pipeline


**User Story:**


As a developer, I want an automated CI pipeline so that code changes are tested and built before integration.


**Acceptance Criteria:**


The pipeline automatically runs on pushes to main and pull requests targeting main.
Dependencies are installed successfully.
Automated tests and application builds complete successfully.
Docker images are built only after the preceding stages pass.


### F7: Health Checks and Logging


**User Story:**


As a developer, I want to monitor application health and logs so that I can identify service failures.


**Acceptance Criteria:**


The backend provides a /api/health endpoint.
PostgreSQL readiness is checked.
Application and container logs are available for troubleshooting.
Failed health checks are reported during integration testing.


### F8: Deployment Rollback


**User Story:**


As a developer, I want to restore a previous stable application version so that the application can recover from deployment failures.


**Acceptance Criteria:**


Stable Docker image versions are retained.
The previous stable version can be restored using documented commands.
Application health checks pass after rollback.
Database data is preserved during application rollback.


---


## 7. Non-Functional Requirements


### 1. Performance


**Requirement:** Dish listing and filtering API responses should complete within 2 seconds under normal test conditions.
**Verification:** Execute at least 20 API requests using the predefined sample dataset and record the response times.
**Success Criteria:** All tested requests should return responses within 2 seconds.


### 2. Security


**Requirement:** Database credentials and sensitive environment variables must not be committed to GitHub or exposed to the frontend.
**Verification:** Confirm that the .env file is excluded through .gitignore, that .env.example contains only placeholder values, and that frontend outputs and API responses do not contain database credentials.
**Success Criteria:** No actual database credentials or sensitive environment values should be present in the repository, frontend build or API responses. Document the verification result.


### 3. Reliability


**Requirement:** All required application services must start successfully and remain operational during integration testing.
**Verification:** Start the application using docker compose up --build and verify the health checks of the frontend, backend, PostgreSQL and Nginx services.
**Success Criteria:** All four services should pass their configured health checks in three consecutive startup tests. The /api/health endpoint should confirm successful database connectivity. Document the test results.


### 4. Accessibility


**Requirement:** The interface must support readable text, clear navigation and keyboard-accessible controls.
**Verification:** Perform keyboard-only navigation using the Tab, Shift + Tab, Enter, Space and arrow keys where applicable. Test all interactive controls, including state, category and budget filters, dish cards and navigation links.
**Success Criteria:** All interactive controls must be accessible and operable using only the keyboard. Keyboard focus must be visible, and users must be able to navigate without becoming trapped. Document the test result for each control.


### 5. Data and Cost


**Requirement:** The project must use sample regional dish data and free-tier or locally hosted development tools.
**Verification:** Review the project dependencies, development tools and deployment environment before the final demonstration.
**Success Criteria:** All required development and testing activities should be completed without paid subscriptions or mandatory paid services.


---


## 8. Scope


### In Scope


Regional Indian dish discovery.
Dish details and estimated pricing.
State, category and budget-based filtering.
Responsive frontend interface.
REST API development.
PostgreSQL database integration.
Docker containerization.
Docker Compose service orchestration.
Nginx reverse proxy configuration.
GitHub Actions CI pipeline.
Health checks and application logging.
Basic deployment rollback strategy.


### Out of Scope


**Online food ordering:** The project focuses on food discovery rather than transactions.
**Payment integration:** Financial transactions are outside the current sprint.
**Live restaurant availability:** Real-time restaurant integration requires external data sources.
**AI-based recommendations:** The current sprint focuses on rule-based filtering and DevOps implementation.
**Kubernetes deployment:** Container orchestration beyond Docker Compose is outside the sprint scope.
**Real-time delivery tracking:** The application does not provide food delivery services.


---


## 9. User Flow and Design


### Main User Journey


User opens the Local Food Explorer homepage.
User browses available regional dishes.
User selects a state, category or budget.
The application displays matching dishes.
User selects a dish.
The application displays detailed dish information.
User returns to explore more dishes.


### User Flow Diagram


    Open Application
           |
           v
       Home Page
           |
           v
    Browse Regional Dishes
           |
           v
    Apply Food Filters
           |
           v
    View Matching Dishes
           |
           v
     Select a Dish
           |
           v
    View Dish Details
           |
           v
    Explore More Dishes


### Screen 1: Home Page


    +------------------------------------------+
    |          LOCAL FOOD EXPLORER             |
    |                                          |
    |      Explore India's Regional Food       |
    |                                          |
    |  State      Category       Budget        |
    |  [Select]   [Select]       [Select]       |
    |                                          |
    |  +-----------+ +-----------+             |
    |  | Dish 1    | | Dish 2    |             |
    |  | State     | | State     |             |
    |  | Price     | | Price     |             |
    |  +-----------+ +-----------+             |
    |                                          |
    +------------------------------------------+


### Screen 2: Dish Details


    +------------------------------------------+
    |             DISH DETAILS                 |
    |                                          |
    |              [Dish Image]                |
    |                                          |
    |  Dish Name:                              |
    |  State:                                  |
    |  Category:                               |
    |  Estimated Price:                        |
    |                                          |
    |  Description:                            |
    |  Regional food information               |
    |                                          |
    |  [Back to Explore]                       |
    +------------------------------------------+


---


## 10. Tech Stack and Architecture


### 10.1 Technology Stack


**Frontend:** React.js, Vite, HTML, CSS and JavaScript.
**Backend:** Node.js and Express.js.
**Database:** PostgreSQL.
**Database Driver:** pg (node-postgres).
**Containerization:** Docker.
**Container Orchestration:** Docker Compose.
**Web Server and Reverse Proxy:** Nginx.
**CI Automation:** GitHub Actions.
**Version Control:** Git and GitHub.
**Frontend Testing:** Vitest and React Testing Library.
**Backend Testing:** Vitest and Supertest.
**Code Quality:** ESLint.
**Monitoring:** Docker health checks and application logs.


### 10.2 System Architecture


    +----------------------+
    |        User          |
    |     Web Browser      |
    +----------+-----------+
               |
               v
    +----------------------+
    |        Nginx         |
    |    Reverse Proxy     |
    +----------+-----------+
               |
       +-------+--------+
       |                |
       v                v
    +-------------+  +----------------+
    |  Frontend   |  |    Backend     |
    | React+Vite  |  | Node+Express   |
    | Static      |  | REST API       |
    | Server      |  +--------+-------+
    +-------------+           |
                              v
                     +----------------+
                     |   PostgreSQL   |
                     |    Database    |
                     +--------+-------+
                              |
                              v
                     +----------------+
                     |   Persistent   |
                     |  Docker Volume |
                     +----------------+


    All four services run in Docker Compose.


### 10.3 Architecture Explanation


The user accesses the application through a web browser.
Nginx receives incoming HTTP requests.
Nginx routes frontend requests to the React frontend service.
Nginx forwards /api requests to the Express backend.
The backend validates the request parameters and processes the business logic.
The backend communicates with PostgreSQL using the pg database driver.
PostgreSQL retrieves regional dish information based on the requested filters.
The backend returns the requested data in JSON format.
The frontend displays the received data to the user.


### 10.4 Application Services


**Frontend Service**


Displays regional dishes.
Provides state, category and budget filters.
Displays detailed dish information.
Communicates with backend APIs using Axios.
Uses relative /api paths for backend communication.
Serves the production-ready React build through a static web server.


**Backend Service**


Handles REST API requests.
Validates state, category and budget parameters.
Processes filtering conditions.
Retrieves dish information from PostgreSQL.
Returns responses in JSON format.
Provides a /api/health endpoint.
Handles application and database errors.


**Database Service**


Stores regional dish information.
Stores dish name, state, category, description, image URL and estimated price.
Supports data retrieval and filtering.
Uses a persistent Docker volume.
Uses database initialization scripts to create the required tables and sample data.


**Nginx Service**


Acts as the application's reverse proxy.
Routes frontend requests to the frontend service.
Routes /api requests to the backend service.
Provides a single application entry point.
Supports client-side navigation through the frontend server configuration.


**Docker Network**


Enables communication between application containers.
Allows services to communicate using Docker service names.
Prevents direct public access to PostgreSQL.
Keeps internal service communication isolated from external requests.


**Docker Volume**


Preserves PostgreSQL data across container restarts.
Maintains dish information during normal container recreation.
Supports persistent database storage.


### 10.5 Docker Container Setup


The application will use four main services.


**1. Frontend Container**


Uses a Dockerfile to install dependencies.
Builds the React application using Vite.
Uses a multi-stage Docker build to reduce the production image size.
Serves the production build through a lightweight static web server.
Communicates with the backend through Nginx.


**2. Backend Container**


Uses a Dockerfile to install Node.js dependencies.
Runs the Express application.
Exposes the backend application port internally.
Communicates with PostgreSQL through the internal Docker network.
Uses environment variables for database configuration.


**3. PostgreSQL Container**


Uses the official PostgreSQL Docker image.
Stores data using a persistent Docker volume.
Initializes the required database tables and sample dish data.
Allows backend communication through the internal network.
Uses pg_isready to verify database readiness.


**4. Nginx Container**


Uses the official Nginx Docker image.
Loads the custom Nginx configuration.
Routes frontend requests to the frontend service.
Routes /api requests to the backend service.
Exposes the application entry point to the host machine.


### 10.6 Docker Compose Configuration


Docker Compose will manage all application services.


The docker-compose.yml file will define:


Frontend service.
Backend service.
PostgreSQL service.
Nginx service.
Service dependencies.
Environment variables.
Port mappings.
Internal Docker network.
Persistent database volume.
Health-check configurations.


**Service Configuration:**


| Service | Internal Port | Purpose |
|---------|---------------|---------|
| frontend | 80 | Serve React production build |
| backend | 5000 | Handle REST API requests |
| database | 5432 | Store regional dish information |
| nginx | 80 | Route incoming application requests |


Only Nginx will expose a public host port.


**Service Dependencies:**


The database service starts first.
The backend starts after PostgreSQL passes its readiness check.
The frontend starts independently.
Nginx routes requests to the frontend and backend services.


**Environment Configuration:**


DB_HOST – PostgreSQL service name.
DB_PORT – PostgreSQL internal port.
DB_NAME – Application database name.
DB_USER – Database username.
DB_PASSWORD – Database password.
PORT – Backend application port.


Environment variables will be maintained in a local .env file.


The .env file must be excluded from Git using .gitignore.
An .env.example file will document the required variables without actual credentials.
Sensitive CI configuration will use GitHub Actions secrets where required.


### 10.7 GitHub Actions CI Pipeline


The CI pipeline will automatically validate application changes before integration.


**Pipeline Triggers:**


Push to the main branch.
Pull request targeting the main branch.


**Pipeline Stages:**


**Stage 1: Checkout**


Checkout the source code from GitHub.
Prepare the CI environment.


**Stage 2: Environment Setup**


Configure the required Node.js version.
Prepare Docker and Docker Compose.
Start an isolated PostgreSQL database for testing.


**Stage 3: Dependency Installation**


Install frontend dependencies using npm ci.
Install backend dependencies using npm ci.
Fail the pipeline if dependency installation fails.


**Stage 4: Code Quality Validation**


Run ESLint for frontend and backend.
Identify syntax and code quality issues.
Stop subsequent stages if required checks fail.


**Stage 5: Automated Testing**


Run frontend tests using Vitest and React Testing Library.
Run backend tests using Vitest and Supertest.
Validate API responses and filtering functionality.
Verify database communication using the isolated test database.


**Stage 6: Application Build**


Generate the production frontend build using Vite.
Validate the backend application.
Confirm that the application is ready for containerization.


**Stage 7: Docker Image Build**


Build frontend and backend Docker images.
Tag images using the Git commit identifier.
Verify that Docker image builds complete successfully.


**Stage 8: Docker Compose Validation**


Validate the Docker Compose configuration.
Start all application services.
Verify frontend, backend, PostgreSQL and Nginx health checks.
Validate API responses through Nginx.


**Stage 9: Image Publishing**


Publish validated application images from successful main branch builds to a container registry.
Retain stable image versions for rollback.
Do not publish images from failed builds or unmerged pull requests.


**CI Pipeline Flow:**


    Push / Pull Request
             |
             v
      Checkout Source Code
             |
             v
      Environment Setup
             |
             v
      Install Dependencies
             |
             v
      ESLint Validation
             |
             v
      Automated Testing
             |
             v
      Build Application
             |
             v
      Build Docker Images
             |
             v
      Validate Docker Compose
             |
             v
      Start Application Services
             |
             v
      Check Service Health
             |
             v
      Verify API Responses
             |
       +-----+-----+
       |           |
       v           v
    Success      Failure
       |           |
       v           v
    Ready for    Review Logs
    Merge


**CI Requirements:**


All required checks must pass before merging into main.
Failed tests must stop subsequent build stages.
CI logs must identify the failed stage.
Docker images must use commit-based version tags.
Stable images must be retained for rollback.
Sensitive configuration must be managed using GitHub Actions secrets where required.
CI testing must use an isolated PostgreSQL database.
Branch protection rules must require successful CI checks before merging.


### 10.8 One-Command Application Startup


The complete application will be started using:


    docker compose up --build


This command will:


Build the application Docker images.
Create the required Docker network.
Create the persistent database volume.
Start PostgreSQL.
Start the backend service.
Start the frontend service.
Start Nginx.
Run configured health checks.


The application will be accessible at:


    http://localhost


### 10.9 Application Shutdown


To stop all application services:


    docker compose down


The persistent PostgreSQL volume will remain available after normal shutdown.


### 10.10 Application Logs


To view logs from all services:


    docker compose logs


To continuously monitor logs:


    docker compose logs -f


To view backend logs:


    docker compose logs backend


To view database logs:


    docker compose logs database


To view Nginx logs:


    docker compose logs nginx


### 10.11 Health Checks


The following health checks will be configured:


**Frontend:** Verify that the frontend application is available.
**Backend:** Verify the /api/health endpoint.
**PostgreSQL:** Verify database readiness using pg_isready.
**Nginx:** Verify that the web server responds successfully.


The backend health endpoint will verify application availability and database connectivity.


**Expected Health Response:**


    {
      "status": "healthy",
      "database": "connected"
    }


If the database is unavailable, the backend will return an appropriate failure status.


### 10.12 Rollback Strategy


Maintain versioned Docker images for stable releases.
Tag Docker images using Git commit identifiers.
Retain stable images in a container registry or deployment environment.
Identify the previously working image version if a deployment fails.
Update the Docker Compose configuration to use the stable image version.
Restart the affected application services.
Verify application health after rollback.
Preserve the PostgreSQL data volume during application rollback.
Ensure database schema compatibility with the restored application version.
Maintain a documented rollback runbook.
Complete the rollback drill within 10 minutes.


---


## 11. Real-World Exposure Plan


### Week 3


Share the initial application prototype with college students and regional food enthusiasts.
Collect feedback on dish discovery, navigation and filtering.
Use college WhatsApp groups and direct peer interactions.


### Week 4


Demonstrate the completed application to at least 10 potential users.
Ask users to find dishes based on state and budget.
Measure task completion and collect usability feedback.
Measure the time taken to discover a regional dish.
Verify whether users can access dish details within 3 clicks.
Demonstrate the Docker-based application startup and CI pipeline to the mentor.


### Expected Outcome


Collect feedback from at least 10 users.
Identify usability and functionality improvements.
Validate the application against the defined success measures.


---


## 12. Milestones and Weekly Plan


### Week 3: Application Development and Containerization


**Dates:** 21-12-2026 to 27-12-2026


**Planned Deliverables:**


Develop the regional food discovery homepage. (F1)
Implement the dish details page. (F2)
Implement state, category and budget filters. (F3)
Develop REST APIs using Node.js and Express.js.
Configure PostgreSQL database integration.
Create database initialization scripts and sample dish data.
Create frontend and backend Dockerfiles. (F4)
Build and test frontend and backend Docker images. (F4)
Implement initial frontend and backend unit tests.
Validate application functionality.


**Expected Outcome:**


A functional regional food discovery application with containerized frontend and backend services.


### Week 4: DevOps Integration and Validation


**Dates:** 28-12-2026 to 03-01-2027


**Planned Deliverables:**


Complete Docker Compose configuration. (F5)
Configure Nginx reverse proxy. (F5)
Validate backend and PostgreSQL communication. (F5)
Implement GitHub Actions CI pipeline. (F6)
Configure automated tests and Docker image builds. (F6)
Implement health checks and logging. (F7)
Prepare rollback strategy. (F8)
Conduct user acceptance testing.
Validate one-command application startup.
Perform a rollback drill.
Complete project documentation and final demonstration.


**Expected Outcome:**


A fully containerized application with automated CI validation, health checks, logging and a documented rollback strategy.


---


## 13. Risks and Mitigation


### R1: Incorrect Regional Dish Information


**Risk:** Incorrect dish descriptions, regional information or estimated prices may reduce user trust.
**Mitigation:** Validate sample dish information and clearly identify prices as estimated.


### R2: Docker Configuration Issues


**Risk:** Incorrect Docker configuration may prevent application services from starting.
**Mitigation:** Test individual Docker containers before integrating them through Docker Compose.


### R3: Database Connection Failure


**Risk:** Backend and PostgreSQL communication failures may affect dish retrieval.
**Mitigation:** Use environment variables, internal Docker networking and database readiness checks.


### R4: CI Pipeline Failure


**Risk:** Dependency installation, test or build failures may delay development.
**Mitigation:** Run automated checks locally before pushing changes and review GitHub Actions logs.


### R5: Database Data Loss


**Risk:** Database information may be lost during container recreation.
**Mitigation:** Use persistent Docker volumes and verify data persistence during integration testing.


### R6: Limited Development Time


**Risk:** The team may not complete all planned features within the sprint.
**Mitigation:** Prioritize mandatory features and complete core application functionality before optional enhancements.


### R7: Deployment Failure


**Risk:** A newly deployed application version may fail.
**Mitigation:** Retain stable Docker images, document rollback commands and perform a rollback drill.


### R8: Insufficient User Feedback


**Risk:** Limited user feedback may reduce the effectiveness of application validation.
**Mitigation:** Collect feedback from college students, domestic travellers and regional food enthusiasts.


---


## 14. Change Log


| Version | Date | What Changed | Why |
|---------|------|--------------|-----|
| v1.0 | 19-12-2026 | Defined the project problem, target users, initial features, requirements and proposed technology stack. | To establish the initial project vision and requirements. |
| v1.1 | 19-12-2026 | Refined target users, improved feature requirements, added user stories and defined measurable success criteria. | To improve requirement clarity and establish measurable outcomes. |
| v1.2 | 19-12-2026 | Updated the technical architecture, defined Docker and CI requirements, and clarified project scope and milestones. | To align the project with DevOps and Docker sprint requirements. |
| v1.3 | 21-12-2026 | Consolidated six goals into four measurable goals. Expanded technical architecture, service communication, Docker Compose configuration, GitHub Actions CI stages, health checks, logging and rollback strategy. | To address mentor feedback and improve technical implementation clarity. |
| v1.4 | 21-12-2026 | Updated Section 7 with measurable requirements, verification methods and success criteria for performance, security, reliability, accessibility and cost. | To address mentor feedback and ensure that non-functional requirements are measurable and testable. |