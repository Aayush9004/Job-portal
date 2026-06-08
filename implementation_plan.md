# React Frontend for Job Portal

Create a modern, highly aesthetic React frontend for the Spring Boot Job Portal backend in the `frontend` directory. The frontend will communicate with the backend at `http://localhost:8989/api/v1` and run on `http://localhost:5173` to comply with the backend's allowed CORS origins.

## User Review Required

We will use a premium **Dark Tech Theme** with violet/indigo gradients, glassmorphism card designs, and smooth transitions to match modern design trends.

> [!NOTE]
> The backend runs on port `8989` and MongoDB/Redis are assumed to be running on standard ports. We will configure the Vite proxy or API client to connect to `http://localhost:8989`.

## Proposed Changes

### Project Initialization

- Use Vite to scaffold a React project in the `frontend` directory: `npx create-vite@latest ./ --template react --no-interactive`.
- Install necessary dependencies:
  - `axios` (for HTTP requests to the backend)
  - `react-router-dom` (for routing/navigation)
  - `lucide-react` (for modern, premium UI icons)

### Component & Page Architecture

We will organize the code cleanly:

```
frontend/src/
├── assets/
├── components/
│   ├── Navbar.jsx          # Dynamic navigation based on auth state
│   ├── JobCard.jsx         # Card component for showing job summary
│   ├── ApplicationCard.jsx # Card component for job applications
│   └── ProtectedRoute.jsx  # Route guards for authentication and roles
├── context/
│   └── AuthContext.jsx     # Handles login, registration, roles, and JWT storage
├── pages/
│   ├── Home.jsx            # Landing page with search and job listings
│   ├── Login.jsx           # Glassmorphic Login page
│   ├── Register.jsx        # Glassmorphic Register page
│   ├── JobDetails.jsx      # Detailed page for a job with Apply actions
│   ├── Dashboard.jsx       # Dynamic dashboard depending on Role (Jobseeker/Recruiter)
│   └── ManageJobs.jsx      # Recruiter tool to create/edit jobs and view applications
├── services/
│   └── api.js              # Axios configuration with request interceptor for JWT
├── App.jsx                 # Routing configuration
├── index.css               # Styling design system (custom variables, modern fonts, gradients)
└── main.jsx
```

---

### [NEW] Services & State

#### [NEW] [api.js](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/services/api.js)
Axios client with automatic JWT token attachment in the request headers:
- `Authorization: Bearer <token>`
- Base URL set to `http://localhost:8989/api/v1`

#### [NEW] [AuthContext.jsx](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/context/AuthContext.jsx)
State management for current user:
- State: `user` (contains name, email, role) and `token`.
- Functions: `login(email, password)`, `register(name, email, password, role)`, `logout()`.
- Persists authentication state in `localStorage` for page reloads.

---

### [NEW] Pages & UI

#### [NEW] [index.css](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/index.css)
Establish the visual guidelines:
- Modern Sans-Serif font (Inter / Outfit) imported from Google Fonts.
- CSS Custom Variables for colors (deep dark background, vibrant purple/indigo primary accent, glass background blur, borders, etc.).
- Reusable utility classes for cards, buttons, grid containers, and custom animations.

#### [NEW] [Home.jsx](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/pages/Home.jsx)
- Stunning hero section with search bars (by title and location).
- Grids of active jobs fetched from `/jobs/public/all` using the search query if active.
- Premium animations on hover.

#### [NEW] [Login.jsx](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/pages/Login.jsx) & [Register.jsx](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/pages/Register.jsx)
- Authentication pages with glassmorphism forms.
- Validation, clear errors, and redirect based on roles upon success.

#### [NEW] [Dashboard.jsx](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/pages/Dashboard.jsx)
- **Jobseeker Dashboard**: View user's submitted applications (fetched from `/applications/my-applications`), their current status (PENDING, ACCEPTED, REJECTED), and options to withdraw applications.
- **Recruiter Dashboard**: View all jobs posted by the recruiter (fetched from `/jobs/recruiter/my-jobs`), toggle job active/inactive status, and access the job management tool.

#### [NEW] [ManageJobs.jsx](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/pages/ManageJobs.jsx)
- Interface for recruiters to create new job postings or edit existing ones.
- Lists applications received for a specific job (fetched from `/applications/job/{jobId}`).
- Ability to update applicant status (ACCEPT, REJECT) with a drop-down.

#### [NEW] [JobDetails.jsx](file:///c:/Users/Aayush/Desktop/spring/JobPortal/frontend/src/pages/JobDetails.jsx)
- Detail view of a job listing.
- If logged in as `ROLE_JOBSEEKER`, displays an application form to submit a cover letter.
- Displays appropriate badges based on job type (remote, full-time, etc.).

---

## Verification Plan

### Automated Tests
- We will verify compile and build success: `npm run build` from the `frontend` folder.

### Manual Verification
1. Start the Spring Boot backend.
2. Spin up the Vite development server using `npm run dev` (running on `http://localhost:5173`).
3. Open the browser and verify the visual styling, navigation, and responsiveness.
4. Test the user authentication flow (register new jobseeker, login, logout, register recruiter).
5. Test the job search and details pages.
6. Test job application submission as a Jobseeker.
7. Test job creation, updating, active/inactive toggling, and applicant status updating as a Recruiter.
