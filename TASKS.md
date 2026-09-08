# ResumeAI — Phased Development Checklist

This document tracks the step-by-step development roadmap for the ResumeAI project. Each phase contains clear deliverables and checkboxes for a 2-person college development team.

---

## Phase 1: Project Foundation
- [ ] Finalize project requirements, scope, and college evaluation rubrics.
- [ ] Establish coding standards, directory naming conventions, and branch strategy.
- [ ] Set up root-level documentation (`PROJECT.md`, `ARCHITECTURE.md`, `TASKS.md`).
- [ ] Choose core libraries and create dependency audit lists for frontend and backend.

---

## Phase 2: Git & GitHub Setup
- [ ] Initialize local Git repository (`git init`).
- [ ] Create a comprehensive `.gitignore` file (ignoring `node_modules`, `.env`, uploaded resumes, build output).
- [ ] Create remote GitHub repository for the project.
- [ ] Add both team members as collaborators with branch protection rules on `main`.
- [ ] Create standard branch workflow: `main` (stable), `develop` (integration), and feature branches (`feature/backend-auth`, `feature/ui-dashboard`).
- [ ] Add a clean `README.md` with setup instructions and project overview.

---

## Phase 3: Backend Setup
- [ ] Initialize backend Node.js environment (`npm init -y` in `backend/`).
- [ ] Install core backend dependencies (`express`, `cors`, `dotenv`, `mongoose`, `multer`, `bcryptjs`, `jsonwebtoken`).
- [ ] Install development dependencies (`nodemon`).
- [ ] Set up modular directory structure:
  - `config/`
  - `middleware/`
  - `modules/` (all 8 target modules)
  - `data/`
- [ ] Configure `server.js` with JSON body parser, CORS, and environment variable support.
- [ ] Implement health check route (`GET /api/health`).
- [ ] Test local backend execution with `npm run dev`.

---

## Phase 4: Frontend Setup
- [ ] Initialize React frontend application (using Vite + React: `frontend/`).
- [ ] Clean up default boilerplate files.
- [ ] Install client-side dependencies (`react-router-dom`, `axios`, `lucide-react` for icons).
- [ ] Establish frontend styling architecture (clean, modular modern CSS or Tailwind CSS).
- [ ] Create folder structure (`components/`, `pages/`, `context/`, `services/`, `utils/`).
- [ ] Set up client-side routing structure:
  - `/login`, `/register`
  - `/dashboard`
  - `/upload`
  - `/analysis/:resumeId`
  - `/jobs`
  - `/profile`
- [ ] Set up global navigation header and layout wrapper.

---

## Phase 5: MongoDB Setup
- [ ] Set up MongoDB database (local MongoDB Community Server or MongoDB Atlas free-tier cluster).
- [ ] Configure environment connection string in `backend/.env` (`MONGODB_URI`).
- [ ] Implement robust connection handler in `backend/config/db.js` with retry/error handling.
- [ ] Verify successful database connection on backend startup.
- [ ] Design and implement base Mongoose schemas:
  - `User.js` (auth, profile preferences, saved jobs)
  - `Resume.js` (file metadata, parsed content, analysis metrics)
  - `Job.js` (job titles, required skills, hiring companies)

---

## Phase 6: Authentication
- [ ] **Backend:**
  - [ ] Implement password hashing on registration using `bcryptjs`.
  - [ ] Implement registration controller (`POST /api/auth/register`).
  - [ ] Implement login controller with JWT generation (`POST /api/auth/login`).
  - [ ] Implement JWT verification middleware (`authMiddleware.js`) to protect private endpoints.
  - [ ] Implement `GET /api/auth/me` endpoint to fetch current authenticated user details.
- [ ] **Frontend:**
  - [ ] Build Login and Register forms with validation and user feedback messages.
  - [ ] Implement `AuthContext` to manage user token, login status, and logout actions.
  - [ ] Configure Axios interceptor to automatically attach `Authorization: Bearer <token>` to outgoing requests.
  - [ ] Implement `ProtectedRoute` component to redirect unauthenticated visitors to `/login`.

---

## Phase 7: Resume Upload
- [ ] **Backend:**
  - [ ] Configure `multer` upload middleware in `middleware/uploadMiddleware.js`.
  - [ ] Restrict file types to `.pdf`, `.docx`, and `.txt`.
  - [ ] Enforce maximum file size limit (e.g., 5 MB).
  - [ ] Create upload endpoint (`POST /api/resumes/upload`).
  - [ ] Save uploaded file safely to `uploads/` directory and record metadata in MongoDB.
  - [ ] Implement endpoints to list user resumes (`GET /api/resumes`) and delete a resume (`DELETE /api/resumes/:id`).
- [ ] **Frontend:**
  - [ ] Build drag-and-drop resume upload zone on `UploadPage.jsx`.
  - [ ] Display file validation errors (invalid extension, file too large).
  - [ ] Show upload progress bar and spinner during processing.
  - [ ] Redirect user to the analysis view upon successful upload.

---

## Phase 8: Resume Parsing
- [ ] **Text Extraction:**
  - [ ] Implement PDF text extraction using `pdf-parse`.
  - [ ] Implement DOCX text extraction using `mammoth`.
  - [ ] Implement raw text reading for `.txt` files.
- [ ] **Section Segmentation:**
  - [ ] Detect standard resume headings using regex (Education, Experience, Skills, Projects, Certifications).
  - [ ] Split document into discrete structured sections.
- [ ] **Entity & Skill Extraction:**
  - [ ] Create curated `skillsDictionary.json` containing 300+ technical and soft skills.
  - [ ] Extract candidate name, email address, phone number, and social links (LinkedIn/GitHub) via regex.
  - [ ] Extract skills by matching parsed text against the skills dictionary.
  - [ ] Extract education records (degree, college/university, graduation year).
  - [ ] Extract experience records (company, job title, date ranges, bullet points).
  - [ ] Extract project records (title, technologies mentioned, description).
- [ ] Persist parsed data into the resume's `parsedData` field in MongoDB.

---

## Phase 9: Resume Analysis
- [ ] **Rule-Based Evaluation Engine:**
  - [ ] Build section presence validator (penalize missing standard sections).
  - [ ] Build action verb scanner using a curated list (`data/actionVerbs.json`).
  - [ ] Build quantifiable impact scanner (detecting percentages, numerical metrics, dollar figures).
  - [ ] Build bullet point length and quality checker (flagging too short or excessively dense bullets).
- [ ] **Scoring Engine:**
  - [ ] Implement weighted scoring algorithm to compute overall **Resume Quality Score (0–100)**.
  - [ ] Categorize findings into **Strengths** and **Weaknesses**.
- [ ] **Suggestions Engine:**
  - [ ] Generate actionable grammar & phrasing recommendations.
  - [ ] Generate bullet point improvement suggestions (encourage active voice & metrics).
  - [ ] Generate missing critical sections alerts.
- [ ] Store analysis results in MongoDB and serve via `GET /api/resumes/:id/analysis`.

---

## Phase 10: ATS Analysis
- [ ] **ATS Scorer & Checker:**
  - [ ] Check section heading compliance (flag non-standard or creative headings).
  - [ ] Check file readability and text density (flag unusual symbols or broken text encodings).
  - [ ] Check contact detail completeness (ensure email and phone are easily extractable).
  - [ ] Calculate ATS Compatibility Score (0–100).
- [ ] **ATS Recommendations:**
  - [ ] Provide explicit warnings (e.g., "Non-standard heading found: 'My Story' — Rename to 'Experience'").
  - [ ] Provide keyword optimization tips for target roles.
- [ ] **Frontend:**
  - [ ] Create ATS Score gauge component.
  - [ ] Display prioritized list of ATS fix recommendations with status badges (*Critical*, *Warning*, *Good*).

---

## Phase 11: Job Database
- [ ] Design Job Schema in `backend/modules/jobs/job.model.js`.
- [ ] Create seed data file (`data/defaultJobRoles.json`) featuring 15–20 diverse tech roles:
  - Frontend Developer, Backend Developer, Full Stack Developer
  - Data Analyst, Data Scientist, Machine Learning Engineer
  - DevOps Engineer, Cloud Architect, QA / Test Engineer
  - UI/UX Designer, Product Manager, Cybersecurity Analyst
- [ ] Write database seed script (`npm run seed:jobs`) to populate MongoDB with default roles, required skills, and target companies.
- [ ] Implement REST endpoints:
  - `GET /api/jobs` (list all roles with filtering by domain/experience)
  - `GET /api/jobs/:id` (detailed view with required and secondary skills)

---

## Phase 12: Recommendation Engine
- [ ] Implement skill gap matching algorithm (`matchingEngine.js`):
  - Calculate match percentage between resume skills and job required/secondary skills.
- [ ] Implement gap analyzer (`gapAnalyzer.js`):
  - Identify matching skills the candidate already possesses.
  - Identify missing skills required for the target role.
  - Provide curated learning paths for missing skills.
  - Suggest relevant companies known for hiring that role.
- [ ] Implement recommendation API: `GET /api/resumes/:id/recommendations`.
- [ ] **Frontend:**
  - [ ] Create Recommended Jobs page (`JobsPage.jsx`).
  - [ ] Display job match cards with match percentage ring.
  - [ ] Show modal or expanded view of "Why You Match" and missing skills.
  - [ ] Add bookmarking feature to save roles to user profile (`POST /api/users/saved-jobs`).

---

## Phase 13: Dashboard
- [ ] **Backend Support:**
  - [ ] Endpoint `GET /api/dashboard/overview` providing aggregated stats:
    - Primary resume overall score & ATS score.
    - Total resumes uploaded.
    - Top 3 recommended job roles.
    - Number of saved jobs.
- [ ] **Frontend Dashboard Page (`DashboardPage.jsx`):**
  - [ ] Summary cards for Resume Score, ATS Score, and Profile Completeness.
  - [ ] Quick action button: "Upload New Resume" and "Scan Target Job".
  - [ ] Resume history table with options to view analysis, set primary, or delete.
  - [ ] Top recommended career roles preview.
  - [ ] Career preferences quick view (Target Role, Work Type, Location).

---

## Phase 14: AI Features (Optional Enhancement Layer)
- [ ] Set up AI configuration adapter (`backend/ai/aiService.js`).
- [ ] Add environment variable for LLM API key (`GEMINI_API_KEY`).
- [ ] Implement graceful fallback: if no API key is provided, the application continues using the rule-based system seamlessly.
- [ ] Feature 1: AI-powered resume summary and professional headline generator.
- [ ] Feature 2: AI-driven bullet point rewriter (rewriting weak bullets into impact-driven statements).
- [ ] Feature 3: Natural language explanation of why a candidate fits or does not fit a specific job role.

---

## Phase 15: Testing
- [ ] **Backend Unit & Integration Tests:**
  - [ ] Test text extraction across sample PDF, DOCX, and TXT test files.
  - [ ] Test skill extraction accuracy against sample candidate resumes.
  - [ ] Test authentication flow (register, login, invalid token rejection).
  - [ ] Test scoring engine boundaries (empty resume, standard resume, strong resume).
- [ ] **Frontend UI & Flow Testing:**
  - [ ] Test user registration, login, and token persistence across browser refreshes.
  - [ ] Test file upload error handling (unsupported format, oversize).
  - [ ] Test responsive design on desktop and mobile viewports.
- [ ] **End-to-End Walkthrough:**
  - [ ] Execute full user journey: Register -> Upload Resume -> View Analysis & ATS Score -> Explore Recommended Jobs -> Save Job -> Update Preferences.

---

## Phase 16: Deployment & Documentation
- [ ] **Deployment Preparation:**
  - [ ] Configure production build scripts (`npm run build`).
  - [ ] Secure production environment variables (`NODE_ENV=production`, secure `JWT_SECRET`).
- [ ] **Hosting:**
  - [ ] Deploy backend to free/low-cost cloud platform (Render, Railway, or VPS).
  - [ ] Deploy frontend to static host (Vercel, Netlify, or Render Static).
  - [ ] Connect production cloud MongoDB Atlas instance.
- [ ] **Project Presentation & Submission Assets:**
  - [ ] Finalize `README.md` with demo screenshots, architecture diagram, and setup guide.
  - [ ] Prepare presentation slides highlighting problem statement, architecture, rule-based vs AI methodology, and demo flow.
