
# StudyFlow – Student Task Manager

## Project Description

StudyFlow is a web application designed to help college students organize assignments, manage deadlines, prioritize schoolwork, and monitor academic progress through a responsive dashboard.

This project demonstrates the complete software development lifecycle, including project planning, Agile development, automated testing, containerization, continuous integration, continuous deployment, and cloud deployment.

## Live Application

Access the deployed application here:

https://student-task-manager-1012500503306.us-central1.run.app

## Application Features

### Core MVP Features

- Create new assignments.
- View existing assignments.
- Edit assignment information.
- Set assignment due dates.
- Mark assignments as completed.
- Reopen completed assignments.
- Delete assignments.
- Store assignments using SQLite.

### Additional Features

1. **Class Organization:** Students can organize assignments by class and filter assignments by course.

2. **Priority Management:** Students can assign Low, Medium, or High priority levels to their assignments.

3. **Upcoming Assignments:** Students can view incomplete assignments due within the next seven days.

### User Experience Improvements

- Professional and responsive StudyFlow dashboard.
- Assignment search functionality.
- Assignment status filtering.
- Academic progress tracking.
- Completed and pending assignment statistics.
- Interactive assignment editing.
- Input validation and error messages.
- Mobile-friendly interface.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Frontend structure |
| CSS | Responsive design and styling |
| JavaScript | Frontend functionality |
| Node.js 22 | Backend runtime |
| Express | REST API and web server |
| SQLite | Relational database |
| Jest | Automated testing |
| Supertest | API endpoint testing |
| Docker | Application containerization |
| Git and GitHub | Version control |
| GitHub Actions | CI/CD automation |
| Google Cloud Run | Cloud hosting |
| Jira | Agile project management |
| Confluence | Project documentation |
| ChatGPT | AI-assisted development |

React was considered during the planning phase. However, HTML, CSS, and JavaScript were selected to reduce complexity and focus on application functionality and deployment.

## Application Architecture

StudyFlow follows a three-tier architecture.

```mermaid
flowchart TD
    A[User Browser] --> B[Presentation Layer]
    B --> C[HTML CSS JavaScript]
    C --> D[Application Layer]
    D --> E[Node.js and Express REST API]
    E --> F[Data Layer]
    F --> G[SQLite Database]
```

### Presentation Layer

The frontend is located in `public/index.html`. It provides the dashboard, assignment forms, search functionality, filtering, and progress tracking.

### Application Layer

The backend is implemented in `server.js` using Node.js and Express. It processes HTTP requests, validates input, handles errors, and communicates with the database.

### Data Layer

SQLite stores assignment information, including titles, due dates, completion status, class names, and priority levels.

The application automatically initializes the database and updates existing database structures when necessary.

## Project Structure

```text
student-task-manager/
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── public/
│   └── index.html
├── tests/
│   └── tasks.test.js
├── .dockerignore
├── .gcloudignore
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Getting Started

### Prerequisites

- Node.js 22
- npm
- Git
- Docker (optional for local development)

### Run Locally

Clone the repository:

```bash
git clone https://github.com/alejandro21-24/student-task-manager.git
```

Navigate to the project directory:

```bash
cd student-task-manager
```

Install dependencies:

```bash
npm ci
```

Start the application:

```bash
npm start
```

Open the application in a browser:

http://localhost:3000

The SQLite database is created automatically when the application starts.

### Run with Docker

Build the Docker image:

```bash
docker build -t student-task-manager .
```

Run the container:

```bash
docker run --rm -p 3000:8080 student-task-manager
```

Open the application:

http://localhost:3000

The Docker container uses Node.js 22 and runs the application on port 8080.

Data stored inside a container without a persistent volume is temporary.

## REST API Documentation

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Access the application dashboard |
| GET | /tasks | Retrieve all assignments |
| GET | /tasks/upcoming | Retrieve upcoming assignments |
| POST | /tasks | Create an assignment |
| PUT | /tasks/:id | Update an assignment |
| DELETE | /tasks/:id | Delete an assignment |

### Example Assignment Request

POST /tasks

```json
{
  "title": "Complete Backend Final Project",
  "due_date": "2026-12-13",
  "class_name": "Backend Development",
  "priority": "High"
}
```

### HTTP Status Codes

- 200: Successful request.
- 201: Assignment successfully created.
- 400: Invalid input.
- 404: Assignment not found.
- 500: Internal server or database error.

## Automated Testing

The project includes 15 automated API tests using Jest and Supertest.

Run the test suite:

```bash
npm test
```

### Test Coverage

1. Retrieve all assignments.
2. Create a new assignment.
3. Reject an empty assignment title.
4. Update assignment completion status.
5. Delete an assignment.
6. Return an error when updating a nonexistent assignment.
7. Return an error when deleting a nonexistent assignment.
8. Create an assignment with a class and priority.
9. Apply default class and priority values.
10. Reject an invalid priority during creation.
11. Update assignment class and priority.
12. Reject an invalid priority during an update.
13. Retrieve upcoming assignments.
14. Exclude completed assignments from upcoming assignments.
15. Exclude assignments outside the upcoming date range.

The testing environment uses an isolated in-memory SQLite database to prevent automated tests from modifying application data.

All 15 automated tests passed during local development and GitHub Actions execution.

### Manual Testing

The following functionality was also tested manually:

- Assignment creation and editing.
- Priority selection.
- Class organization and filtering.
- Assignment search.
- Upcoming assignments.
- Completion and reopening.
- Dashboard statistics.
- Assignment deletion.
- Local database persistence.
- Cloud application accessibility.

## Continuous Integration and Continuous Deployment

The CI/CD pipeline is defined in:

`.github/workflows/ci-cd.yml`

GitHub Actions automatically runs tests and verifies the Docker build whenever code is pushed or a pull request is created.

Production deployment occurs only when changes reach the main branch and the automated testing job succeeds.

### CI/CD Workflow

```mermaid
flowchart TD
    A[Push or Pull Request] --> B[Install Dependencies]
    B --> C[Run Automated Tests]
    C --> D{Tests Passed?}
    D -->|No| E[Stop Pipeline]
    D -->|Yes| F[Verify Docker Build]
    F --> G{Push to Main?}
    G -->|No| H[Complete CI Checks]
    G -->|Yes| I[Authenticate with Google Cloud]
    I --> J[Save Previous Revision]
    J --> K[Deploy to Cloud Run]
    K --> L[Route Traffic to Latest Revision]
    L --> M[Verify Application]
    M --> N{Verification Successful?}
    N -->|Yes| O[Production Deployment Complete]
    N -->|No| P[Restore Previous Revision]
```

### Deployment Verification

The pipeline verifies:

- The StudyFlow dashboard is accessible.
- The assignments API responds successfully.
- The upcoming assignments endpoint responds successfully.
- Production traffic is directed to the latest revision.

### Rollback Strategy

Before deployment, the pipeline records the previous Cloud Run revision.

If deployment or application verification fails, the rollback step attempts to restore production traffic to the previous revision.

The rollback mechanism has been implemented, and its execution was observed during deployment troubleshooting. A complete recovery test involving a deliberately defective deployed revision remains pending.

## Google Cloud Deployment

StudyFlow is deployed using Google Cloud Run.

- Service: student-task-manager
- Region: us-central1
- Deployment method: GitHub Actions
- Authentication: Workload Identity Federation
- Container platform: Docker and Google Cloud Build

Workload Identity Federation allows GitHub Actions to authenticate with Google Cloud without storing a long-lived service account key in the repository.

## Security and Error Handling

The application includes the following security and reliability practices:

- Parameterized SQLite queries.
- Assignment title validation.
- Class name validation.
- Priority validation.
- Appropriate HTTP status codes.
- Generic database error responses.
- Safe frontend rendering of assignment text.
- Isolated automated testing database.
- Secure cloud authentication through Workload Identity Federation.
- Deployment file exclusions.
- Automated testing before production deployment.

The `.gitignore`, `.dockerignore`, and `.gcloudignore` files exclude local databases, environment files, temporary Google Cloud authentication files, and unnecessary development files.

## Agile Project Management

Jira and Confluence were used to organize development activities, document technical decisions, and track project progress.

### Sprint 1: MVP Development

- Establish project requirements.
- Create the GitHub repository.
- Develop the Express backend.
- Implement the SQLite database.
- Create the initial frontend.
- Implement assignment management.
- Configure Docker.
- Test the MVP.

### Sprint 2: Production Ready

- Install Jest and Supertest.
- Implement seven initial automated tests.
- Configure GitHub Actions.
- Configure secure Google Cloud authentication.
- Implement automated Cloud Run deployment.
- Add deployment verification.
- Implement rollback functionality.
- Troubleshoot Google Cloud permissions.

### Sprint 3: Feature Implementation

- Implement class organization.
- Implement assignment priority levels.
- Implement upcoming assignment functionality.
- Develop the StudyFlow dashboard.
- Add search and filtering.
- Add eight additional automated tests.
- Improve deployment traffic routing.
- Strengthen deployment security.
- Prepare final project documentation.

## GitHub Development Workflow

Development followed a feature-branch workflow.

Branches used during development include:

- `main`
- `feature/mvp-task-manager`
- `feature/cicd-pipeline`
- `feature/sprint-3-enhancements`
- `fix/deployment-traffic`

Changes were organized into descriptive commits and submitted through pull requests.

Automated GitHub Actions checks were used to validate changes before merging them into the main branch.

## AI-Assisted Development

ChatGPT was used throughout the project as a development and learning assistant.

### Example 1: Backend Development

AI assisted with designing Express routes, implementing parameterized SQLite queries, and adding input validation and error handling.

The generated code was reviewed and tested locally.

### Example 2: Automated Testing

AI assisted with creating Jest and Supertest tests for assignment management, class organization, priority validation, and upcoming assignments.

The tests were executed locally and through GitHub Actions to verify application behavior.

### Example 3: Docker Troubleshooting

During MVP development, the SQLite dependency caused a compatibility issue inside the Docker container.

AI assisted with identifying the dependency compatibility problem and improving the Docker configuration.

The Docker image was rebuilt and tested successfully.

### Example 4: Cloud Deployment

AI assisted with configuring GitHub Actions, Workload Identity Federation, and Google Cloud deployment permissions.

Deployment errors were investigated and resolved through GitHub Actions logs and Google Cloud configuration.

### Example 5: Production Traffic Routing

A successful deployment initially continued serving an older application revision.

AI assisted with identifying the Cloud Run traffic routing issue and adding an explicit traffic update step to the CI/CD pipeline.

Additional production verification checks were implemented.

### Example 6: Frontend Development

AI assisted with designing the StudyFlow dashboard, responsive layout, search functionality, assignment filters, and progress statistics.

The interface was manually tested to confirm its functionality.

AI-assisted sections are identified through comments in the application source code and CI/CD configuration.

AI-generated suggestions were reviewed, implemented, tested, and adjusted throughout development.

## Known Limitations

- SQLite provides persistent storage during normal local development.
- Google Cloud Run uses an ephemeral container filesystem. Assignment data is not guaranteed to survive instance restarts, scaling events, or new deployments.
- A managed cloud database was not added to avoid additional infrastructure costs.
- The application does not currently implement individual user accounts or authentication.
- The deployed application is intended for academic demonstration rather than storing sensitive or confidential information.
- Full rollback recovery testing remains pending.

## Future Improvements

Potential future improvements include:

- Persistent cloud database integration.
- User registration and authentication.
- Individual student accounts.
- Assignment reminders and notifications.
- Calendar integration.
- Additional accessibility improvements.
- Expanded automated test coverage.

## Project Links

### GitHub Repository

https://github.com/alejandro21-24/student-task-manager

### Deployed Application

https://student-task-manager-1012500503306.us-central1.run.app

### Jira Project

https://alejandroquiles42.atlassian.net/jira/software/projects/STM/boards/3/backlog

### Confluence Documentation

https://alejandroquiles42.atlassian.net/wiki/x/jgEB

## Project Conclusion

StudyFlow demonstrates the development of a functional student assignment management application using professional software development practices.

Throughout the project, I gained practical experience with backend development, REST APIs, relational databases, frontend development, automated testing, Docker, cloud deployment, CI/CD pipelines, Agile project management, and AI-assisted programming.

The project progressed from a basic MVP into a responsive application with additional features, automated quality checks, and cloud deployment capabilities.
