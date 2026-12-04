# CareerOS

**AI-Powered Career & Placement Ecosystem** — a unified career and placement management platform connecting **Students**, **Recruiters**, and **Administrators**.

---

## Architecture & Tech Stack

```
React Frontend (Vite) ──▶ Spring Boot REST APIs ──▶ MongoDB (CareerOS)
```

### Frontend (`Frontend/`)
- **React 19** + **Vite** (JavaScript)
- **Tailwind CSS v4**
- **React Router DOM** for role-protected routing
- **Axios** with centralized request/response interceptors
- **Lucide React** for icons
- **Recharts** for dashboard and platform analytics

### Backend (`Backend/`)
- **Java 21** + **Spring Boot 4.2.0** (Maven)
- **Spring Web** (RESTful controllers & DTOs)
- **Spring Data MongoDB**
- **Spring Security** (stateless Bearer token filter + BCrypt password hashing + role-based access control)
- **Spring Validation** & global exception handling
- **Lombok**

### Database
- **MongoDB** (`mongodb://localhost:27017/CareerOS`)

---

## Project Structure

```text
CareerOS/
├── Backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/careeros/backend/
│       │   │   ├── config/       # SecurityConfig, SecurityAuthFilter, DataSeeder, DatabaseTestController
│       │   │   ├── controller/   # AuthController, JobController, StudentController, RecruiterController, AdminController, NotificationController
│       │   │   ├── dto/          # Request/Response DTOs and AI/ML integration contracts
│       │   │   ├── exception/    # GlobalExceptionHandler & custom exceptions
│       │   │   ├── model/        # MongoDB @Document models & enums
│       │   │   ├── repository/   # Spring Data MongoDB repositories
│       │   │   ├── service/      # Business logic & local PDF resume storage
│       │   │   └── util/         # TokenService, ProfileCompletionUtil, InitialsUtil
│       │   └── resources/
│       │       └── application.properties
│       └── test/java/com/careeros/backend/
│           ├── BackendApplicationTests.java
│           └── CareerOsApiIntegrationTests.java
└── Frontend/
    ├── .env
    ├── package.json
    └── src/
        ├── components/           # Common UI components & DashboardLayout / ProtectedRoute
        ├── context/              # AuthContext & ToastContext
        ├── hooks/                # useAuth & useToast
        ├── pages/
        │   ├── public/           # LandingPage, LoginPage, RegisterPage
        │   ├── student/          # Dashboard, Profile, Resume, Jobs, Applications, Skills, AI Assistant
        │   ├── recruiter/        # Dashboard, Company Profile, Jobs, Candidates, Applications, Analytics
        │   └── admin/            # Dashboard, Users, Recruiter Verification, Jobs, Analytics, Monitoring
        ├── services/             # Axios API client & role service modules
        └── utils/                # Formatters, validators, and storage helpers
```

---

## Implemented Modules

### 1. Student Workspace (`/student/*`)
- **Career Dashboard**: Profile completion indicator, application pipeline chart, recommended openings, skills overview, and upcoming interviews/deadlines.
- **Student Profile**: Personal details, education info, technical & soft skills, projects, certifications, and experience with live completion calculation.
- **Resume Management**: Upload, view, download, replace, and delete PDF resumes (max 5 MB, validated by PDF magic header) with an AI resume analysis integration contract.
- **Job Opportunities**: Browse active, approved openings with search and filters (location, job type, skill) and one-click application with optional cover note.
- **My Applications**: Track submitted applications across `Applied`, `Under Review`, `Shortlisted`, `Interview`, and `Rejected` stages.
- **Skills & Learning**: Displays stored skills and clean integration placeholders for AI/ML skill-gap analysis and learning roadmap generation.
- **AI Career Assistant**: Interactive chat UI wired to the backend assistant integration endpoint (ready to connect to an external AI/ML service).

### 2. Recruiter Workspace (`/recruiter/*`)
- **Overview**: Active jobs, total applications, shortlisted candidates, upcoming interviews, and pipeline breakdown.
- **Company Profile**: Manage company description, industry, website, headquarters, registration ID, hiring focus, and recruiter contact details.
- **Job Management**: Create, edit, publish, close, and delete job postings with skills, compensation, work mode, and deadlines.
- **Candidate Management**: Search applicants, filter by skills and experience, inspect full student profiles, and view/download candidate PDF resumes.
- **Application Management**: Filter applications per job/status, shortlist or reject candidates, record recruiter notes, and schedule interviews (triggers student notifications).
- **Analytics**: Per-job application metrics and candidate status distribution charts.

### 3. Admin Console (`/admin/*`)
- **Overview**: Platform-wide totals for students, recruiters, jobs, applications, role distribution, and recent security events.
- **User Management**: Search and filter student, recruiter, and admin accounts; activate or deactivate accounts.
- **Recruiter Verification**: Review registered companies and approve or reject verification requests with remarks.
- **Job Moderation**: Inspect all job postings, approve or reject pending listings, and remove inappropriate jobs.
- **Platform Analytics**: Live user, job moderation, application stage, and monthly activity charts.
- **System Monitoring**: Real-time security and audit log (`security_events`) with severity filtering and event review tracking.

---

## MongoDB Collections

- `users`
- `student_profiles`
- `recruiter_profiles`
- `jobs`
- `applications`
- `resumes`
- `notifications`
- `security_events`

---

## Local Setup & Running

### Prerequisites
- **Java 21**
- **Node.js** (18+) and **npm**
- **MongoDB Community Server** running on `localhost:27017`

### 1. Backend (`Backend/`)
Configuration in `Backend/src/main/resources/application.properties`:
```properties
spring.application.name=CareerOS
spring.mongodb.uri=mongodb://localhost:27017/CareerOS
spring.mongodb.database=CareerOS
server.port=8080
```

Run the Spring Boot server:
```powershell
cd Backend
.\mvnw.cmd spring-boot:run
```

### 2. Frontend (`Frontend/`)
Ensure `Frontend/.env` points to the backend API:
```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Install dependencies and start the Vite dev server:
```powershell
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## REST API Overview

| Group | Base Path | Access |
| --- | --- | --- |
| Health Check | `/api/test/db` | Public |
| Authentication | `/api/auth/register`, `/api/auth/login`, `/api/auth/me` | Public / Authenticated |
| Public Jobs | `/api/jobs`, `/api/jobs/{id}` | Public |
| Notifications | `/api/notifications/**` | Authenticated |
| Student APIs | `/api/student/**` | `ROLE_STUDENT` |
| Recruiter APIs | `/api/recruiter/**` | `ROLE_RECRUITER` |
| Admin APIs | `/api/admin/**` | `ROLE_ADMIN` |

---

## Starter Seed Accounts (Development Mode)

When `careeros.seed.enabled=true`, `DataSeeder` populates starter records if the collections are empty:

| Role | Email | Password |
| --- | --- | --- |
| Student | `aditya.prasad@careeros.demo` | `Student@123` |
| Recruiter | `ananya.verma@razorpay.demo` | `Recruiter@123` |
| Admin | `vikram.nair@careeros.demo` | `Admin@123` |

---

## Integration Points

- **AI/ML Module**:
  - `GET /api/student/ai/skill-gap` (`AiIntegrationDto`)
  - `GET /api/student/ai/roadmap` (`AiIntegrationDto`)
  - `POST /api/student/ai/assistant` (`AiAssistantDtos`)
  - `Resume.aiAnalysisStatus` and `Resume.aiIntegrationNote` on uploaded PDF resumes
- **Cybersecurity Module**:
  - `SecurityConfig`, `SecurityAuthFilter`, and `TokenService` (`HmacSHA256` token provider)
  - `BCryptPasswordEncoder` password hashing
  - `SecurityEvent` (`security_events` collection) + `GET /api/admin/security-events` & `PATCH /api/admin/security-events/{id}/acknowledge`

---

## Verification

- **Frontend lint & production build**:
  ```powershell
  cd Frontend
  npm run lint
  npm run build
  ```
- **Backend tests** (requires local MongoDB running on `localhost:27017`):
  ```powershell
  cd Backend
  .\mvnw.cmd test
  ```
