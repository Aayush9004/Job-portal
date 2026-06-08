# JobNexus — Secure, Scalable Job Portal 

🚀 **Hiring Team Assignment Submission for Primetrade.ai**  
*Internship Role: Backend Developer (Intern)*

JobNexus is a modern, responsive, and secure full-stack Job Portal. It features a robust **Spring Boot 3.x REST API** (primary focus) backed by **MongoDB** and **Redis Caching**, secured with **JWT Authentication** and role-based route access. The frontend is built using **React (Vite)** with a custom **Glassmorphism Dark-Tech UI** and complete API integrations.

---

## 📌 Features Implementation Checklist

### 1. Backend (Primary Focus)
*   [x] **Authentication**: User registration and login with **BCrypt password hashing** and stateless **JWT token generation**.
*   [x] **Role-Based Access Control (RBAC)**: Custom roles (`ROLE_JOBSEEKER`, `ROLE_RECRUITER`, `ROLE_ADMIN`) restricting endpoints at both Spring Security and Method levels (`@PreAuthorize`).
*   [x] **Secondary Entity CRUD**: Complete CRUD operations for **Jobs** (toggles, updates, deletes) and **Applications** (apply, withdraw, status evaluations).
*   [x] **API Design & Versioning**: Structured under `/api/v1/...` conforming to RESTful standards.
*   [x] **Validation & Error Handling**: Request validations via JSR-380 annotations (`@NotBlank`, `@Email`, etc.) and a centralized exception handler (`@RestControllerAdvice`) returning standardized JSON error responses.
*   [x] **API Documentation**: Integrated **Swagger OpenAPI 3** at `/swagger-ui.html`.
*   [x] **Database Schema**: Flexible document models using **MongoDB**.

### 2. Frontend UI (Supportive)
*   [x] **React.js & Vite**: Fast development server running on `http://localhost:5173` (integrated with CORS configuration).
*   [x] **Authentication flows**: Seamless login/registration forms with token storage in `localStorage`.
*   [x] **Protected Dashboards**: Custom wrapper routes (`ProtectedRoute.jsx`) safeguarding recruiter and candidate views.
*   [x] **Role-Based Workflows**:
    *   *Jobseekers* can browse jobs, search by title/location, apply with a cover letter, view application status, and withdraw pending applications.
    *   *Recruiters* can publish job listings, toggle listing visibility, delete listings, inspect candidates' cover letters, and **Accept/Reject** applications.
*   [x] **Design Aesthetics**: Custom CSS system (no heavy external component packages) featuring violet/indigo gradients, backdrop blur cards, and hover micro-animations.

### 3. Security & Scalability
*   [x] **Secure JWT Integration**: Bearer Token injection via Axios request interceptors.
*   [x] **Caching (Redis)**: Implemented `@Cacheable` and `@CacheEvict` annotations for active jobs list queries to prevent database stress.
*   [x] **Serialization Safeguards**: Configured custom Redis serializers utilizing Jackson's `JavaTimeModule` to support `java.time.LocalDateTime` operations.

---

## 🏗️ Project Structure

```text
JobPortal/
├── jobportal/                  # Spring Boot Backend
│   ├── src/main/java/com/microcoder/jobportal/
│   │   ├── config/             # Security configurations, CORS, Swagger, Redis Cache settings
│   │   ├── controller/         # API Controllers (Auth, Jobs, Applications, Admin)
│   │   ├── dto/                # Request & Response payload mappings (Data Transfer Objects)
│   │   ├── exception/          # GlobalExceptionHandler and Custom Exceptions
│   │   ├── model/              # MongoDB Entities (User, Job, Application, Role, JobType)
│   │   ├── repository/         # MongoDB Repositories
│   │   ├── security/           # JWT Filter & token utilities
│   │   └── service/            # Core business layer services
│   └── pom.xml
│
└── frontend/                   # React.js (Vite) Frontend
    ├── src/
    │   ├── components/         # Reusable layouts (Navbar, JobCard, ProtectedRoute)
    │   ├── context/            # AuthContext (login, registration, logout actions)
    │   ├── pages/              # Main Views (Home, Login, Register, JobDetails, Dashboard, ManageJobs)
    │   ├── services/           # Axios instance with request/response headers configuration (api.js)
    │   ├── App.jsx             # Core router layout
    │   └── index.css           # Global custom theme & design system
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Quick Start & Setup

### Prerequisites
*   **Java**: JDK 17 or higher
*   **Node.js**: v18+ and npm
*   **MongoDB**: Running on `mongodb://localhost:27017`
*   **Redis**: Running on `redis://localhost:6379`

### Step 1: Start the Spring Boot Backend
1. Navigate to the backend directory:
   ```bash
   cd jobportal
   ```
2. Build and run the application using the Maven wrapper:
   ```bash
   ./mvnw spring-boot:run
   ```
3. The server will start on port **`8989`**. You can verify that it is active by checking the Swagger docs:  
   🔗 **[http://localhost:8989/swagger-ui.html](http://localhost:8989/swagger-ui.html)**

### Step 2: Start the React Frontend
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the package dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to:  
   🔗 **[http://localhost:5173/](http://localhost:5173/)** (CORS matches this origin)

---

## 📡 API Endpoints Summary

### 🔑 Authentication (`/api/v1/auth`)
*   `POST /register` — Sign up a new user (`ROLE_JOBSEEKER` or `ROLE_RECRUITER`)
*   `POST /login` — Log in and receive a Bearer JWT Token

### 💼 Jobs (`/api/v1/jobs`)
*   `GET /public/all` — Retrieve all active listings (cached via Redis)
*   `GET /public/{jobId}` — Fetch job details
*   `GET /public/search/title?title=...` — Search jobs by title keywords
*   `GET /public/search/location?location=...` — Search jobs by location keywords
*   `POST /recruiter/create` — Create a new job listing (*Recruiter Only*)
*   `GET /recruiter/my-jobs` — Retrieve recruiter's posted listings (*Recruiter Only*)
*   `PUT /recruiter/update/{jobId}` — Modify listing details (*Recruiter Only*)
*   `DELETE /recruiter/delete/{jobId}` — Remove job posting (*Recruiter Only*)
*   `PATCH /recruiter/toggle/{jobId}` — Toggle active/inactive status (*Recruiter Only*)

### 📄 Applications (`/api/v1/applications`)
*   `POST /apply` — Submit application with a cover letter (*Jobseeker Only*)
*   `GET /my-applications` — Retrieve jobseeker's submitted applications (*Jobseeker Only*)
*   `DELETE /withdraw/{applicationId}` — Withdraw a pending application (*Jobseeker Only*)
*   `GET /job/{jobId}` — List all applications for a specific job (*Recruiter Only*)
*   `PATCH /status/{applicationId}?status=...` — Accept or Reject candidate (`ACCEPTED`, `REJECTED`) (*Recruiter Only*)

### 🛡️ Admin (`/api/v1/admin`)
*   `GET /stats` — Retrieve system stats (Users, Jobs, Applications counts) (*Admin Only*)

---

## ⚡ Scalability & System Architecture Design Note

To ensure the portal operates efficiently under heavy load, the following patterns were integrated:

### 1. High-Performance Caching Layer (Redis)
Database read operations (such as loading public jobs) are cached to Redis.
- **Cache Hits**: Repeated requests for the home directory bypass the MongoDB database and read directly from Redis memory (response time < 10ms).
- **Eviction Controls**: Using `@CacheEvict(value = "jobs", allEntries = true)` on creation, modification, or toggle endpoints guarantees that cached listings are flushed immediately when changes occur, preventing stale data.
- **Jackson Serializer Tuning**: Built a custom `GenericJackson2JsonRedisSerializer` mapping JSR-310 datetime objects, enabling robust parsing of Java 8 date/time classes.

### 2. Stateless Session Model
The authentication system uses stateless JSON Web Tokens (JWT).
- The server does not store session states. All user authorization details (ID, Email, Roles) are encapsulated in the token.
- This enables **Horizontal Scalability**. Multiple instances of the Spring Boot backend can be spawned behind a Load Balancer (like Nginx or AWS ALB) without needing sticky sessions or synchronized in-memory session stores.

### 3. Database Selection (MongoDB)
MongoDB is selected for metadata flexibility:
- Job postings frequently change structure (additional fields like remote policies, skills array, benefits, or custom company profiles). A document database adapts to schema changes without locking transactional SQL tables or forcing migrations.
- Indexing is configured on `active` flags, `recruiterId`, and text queries to enable O(1) searches.

### 4. Microservices Extensibility
The directory structure is decoupled by packages:
- The `controller`, `service`, and `repository` layers are clearly defined for each component.
- The `auth`, `jobs`, and `applications` contexts are structured so they can easily be isolated and split into independent microservices communicating via an Event Bus (e.g. RabbitMQ or Kafka) or REST gateways as the platform grows.
