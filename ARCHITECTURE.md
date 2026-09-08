# ResumeAI — System Architecture

## 1. High-Level Architecture Overview

ResumeAI follows a clean, decoupled **3-tier Client-Server architecture** optimized for a 2-person college development team. The design emphasizes modularity, separation of concerns, and ease of debugging without introducing unnecessary enterprise complexity.

```
+-------------------------------------------------------------------------+
|                              FRONTEND                                   |
|                        React Single Page App                            |
|          (Components, State Hooks, UI Layouts, API Client)              |
+------------------------------------+------------------------------------+
                                     |
                                     | HTTPS / JSON (REST API)
                                     v
+-------------------------------------------------------------------------+
|                              BACKEND                                    |
|                      Node.js & Express Server                           |
|  +-------------------------------------------------------------------+  |
|  |                          API Gateway / Routes                     |  |
|  +-------------------------------------------------------------------+  |
|  | Modules:                                                          |  |
|  |  1. Auth Module             2. Users Module                       |  |
|  |  3. Resumes Module          4. Resume Parsing Module              |  |
|  |  5. Resume Analysis Module  6. ATS Analysis Module                |  |
|  |  7. Jobs Module             8. Job Recommendations Module         |  |
|  +-------------------------------------------------------------------+  |
|  | (Optional Extension Layer): AI Adapter (Google Gemini / LLM)       |  |
|  +-------------------------------------------------------------------+  |
+------------------------------------+------------------------------------+
                                     |
                                     | Mongoose ODM
                                     v
+-------------------------------------------------------------------------+
|                              DATABASE                                   |
|                          MongoDB Database                               |
|        (Users, Resumes, ParsedProfiles, AnalysisResults, JobRoles)      |
+-------------------------------------------------------------------------+
```

---

## 2. Core Architecture Philosophy

1. **Rule-Based Foundation First (No Mandatory External AI Dependency):**
   - The core parsing, scoring, ATS evaluation, and matching engines run entirely on deterministic rules, regular expressions, keyword taxonomies, and weighted heuristics.
   - *Why this matters for a college project:*
     - Works 100% offline or with zero API costs.
     - No rate limits or network latency during live demonstrations.
     - Easy to explain and defend in academic project vivas (algorithmic transparency).
2. **Pluggable AI Extension Layer:**
   - AI is wrapped behind an adapter interface. When enabled, it enriches the rule-based output (e.g., bullet point rewriting, personalized tone analysis) without breaking core functionality if the AI service is disabled or unavailable.
3. **Simplicity Over Microservices:**
   - Single unified backend repository running Node.js + Express.
   - Clean folder structure separating controllers, services, and models so two developers can work concurrently without merge conflicts.

---

## 3. Frontend Architecture (React)

The frontend is a single-page application built using modern React (functional components and hooks).

### Directory Layout
```
frontend/
├── public/
│   ├── index.html
│   └── favicon.ico
└── src/
    ├── assets/             # Icons, images, brand assets
    ├── components/         # Reusable UI elements
    │   ├── common/         # Buttons, Inputs, Modals, Badges, Loaders
    │   ├── layout/         # Navbar, Sidebar, Footer, PageWrapper
    │   ├── resume/         # FileUploader, ScoreCard, ATSReport, SkillList
    │   └── jobs/           # JobCard, MatchBadge, SkillGapView
    ├── context/            # React Contexts (AuthContext, ResumeContext)
    ├── hooks/              # Custom hooks (useAuth, useResume, useFetch)
    ├── pages/              # Main view screens
    │   ├── AuthPage.jsx    # Login / Register
    │   ├── DashboardPage.jsx # Overview, quick actions, history
    │   ├── UploadPage.jsx  # Resume file dropzone & status
    │   ├── AnalysisPage.jsx# Detailed score breakdown & suggestions
    │   ├── JobsPage.jsx    # Recommended roles & skill gaps
    │   └── ProfilePage.jsx # Career preferences & settings
    ├── services/           # Axios/Fetch API client wrappers
    │   ├── api.js          # Base axios instance with JWT interceptor
    │   ├── authService.js
    │   ├── resumeService.js
    │   └── jobService.js
    ├── utils/              # Formatting helpers, score color-coders
    ├── App.jsx             # Route definitions (react-router-dom)
    └── index.jsx           # Entry point
```

---

## 4. Backend Architecture (Node.js / Express)

The backend is structured into **8 distinct functional modules**. Each module owns its routes, controller logic, and service heuristics.

### Directory Layout
```
backend/
├── config/                 # DB connection, environment variables
│   └── db.js
├── middleware/             # Shared Express middleware
│   ├── authMiddleware.js   # JWT token verification
│   ├── uploadMiddleware.js # Multer configuration for file uploads
│   └── errorMiddleware.js  # Global error handling
├── modules/
│   ├── auth/               # 1. Authentication Module
│   │   ├── auth.routes.js
│   │   └── auth.controller.js
│   ├── users/              # 2. Users Module
│   │   ├── user.model.js
│   │   ├── user.routes.js
│   │   └── user.controller.js
│   ├── resumes/            # 3. Resumes Module
│   │   ├── resume.model.js
│   │   ├── resume.routes.js
│   │   └── resume.controller.js
│   ├── parser/             # 4. Resume Parsing Module
│   │   ├── textExtractor.js # Extracts raw text from PDF/DOCX/TXT
│   │   ├── sectionDivider.js# Segregates Education, Experience, Skills
│   │   └── entityExtractor.js# Extracts entities using dictionaries & regex
│   ├── analysis/           # 5. Resume Analysis Module
│   │   ├── rules/          # Rule-based checks (quantifiable metrics, length)
│   │   ├── scoreEngine.js  # Calculates 0-100 overall score
│   │   └── suggestions.js  # Generates actionable improvement tips
│   ├── ats/                # 6. ATS Analysis Module
│   │   ├── formatChecker.js# Checks margins, font consistency, columns
│   │   ├── keywordDensity.js# Checks core domain keyword presence
│   │   └── atsScorer.js    # Calculates ATS compliance score
│   ├── jobs/               # 7. Jobs Module
│   │   ├── job.model.js    # Schema for job roles & skill taxonomies
│   │   ├── job.routes.js
│   │   └── job.controller.js
│   └── recommendations/    # 8. Job Recommendations Module
│       ├── matchingEngine.js# Weighted Jaccard / Cosine similarity matching
│       └── gapAnalyzer.js   # Calculates matching vs. missing skills
├── data/                   # Seed data and static taxonomies
│   ├── skillsDictionary.json # Curated tech/soft skills lookup
│   ├── actionVerbs.json    # High-impact resume verbs
│   └── defaultJobRoles.json # Seed job profiles with required skills
├── ai/                     # (Optional) AI Adapter
│   └── aiService.js        # Optional Gemini/LLM integration
├── server.js               # Express application setup and listener
└── package.json
```

---

## 5. Backend Modules Detail

### 1. Authentication Module (`modules/auth`)
- **Responsibilities:** User registration, password hashing via `bcryptjs`, login validation, and JWT token issuance.
- **Security:** Standard Bearer token authentication header passed to protected routes.

### 2. Users Module (`modules/users`)
- **Responsibilities:** Managing user profile details, target job roles, preferred work locations, work type (Remote/Hybrid/Onsite), experience level, and salary expectations.

### 3. Resumes Module (`modules/resumes`)
- **Responsibilities:** Handling file uploads via `multer`, saving file metadata to MongoDB, associating multiple resumes with a user account, and tracking version history.

### 4. Resume Parsing Module (`modules/parser`)
- **Responsibilities:**
  - **Raw Extraction:** Utilizes `pdf-parse` (for PDF), `mammoth` (for DOCX), and standard UTF-8 stream readers (for TXT).
  - **Section Segmentation:** Identifies standard section boundaries (e.g., `EXPERIENCE`, `EDUCATION`, `SKILLS`, `PROJECTS`) using header regex patterns.
  - **Entity Extraction:** Matches text against `skillsDictionary.json` to extract hard and soft skills; extracts email, phone, and URLs using regular expressions.

### 5. Resume Analysis Module (`modules/analysis`)
- **Responsibilities:**
  - **Section Completeness:** Verifies if all essential sections are present.
  - **Action Verb Density:** Scans bullet points for strong action verbs from `actionVerbs.json`.
  - **Quantifiable Results Check:** Identifies numerical achievements (e.g., percentages, metrics, dollar amounts).
  - **Calculates Overall Score:** Aggregates weighted criteria into a clean 0–100 score with targeted feedback.

### 6. ATS Analysis Module (`modules/ats`)
- **Responsibilities:**
  - Evaluates how easily standard ATS parsers process the document.
  - Checks for non-standard section headers (e.g., "Where I've Been" instead of "Experience").
  - Identifies parsing blockers (excessive special characters, overly long paragraphs, missing contact info).
  - Produces an ATS score (0–100) and actionable fix-list.

### 7. Jobs Module (`modules/jobs`)
- **Responsibilities:** CRUD operations and queries for predefined job roles (e.g., Frontend Developer, Backend Engineer, Data Scientist, DevOps Engineer, QA Analyst).
- **Data Attributes:** Title, department, description, required core skills, nice-to-have skills, experience tiers, and sample hiring companies.

### 8. Job Recommendations Module (`modules/recommendations`)
- **Responsibilities:**
  - Compares the candidate’s extracted skills and experience against the job database.
  - Computes a Match Percentage using a weighted matching algorithm:
    $$\text{Match Score} = \left(\frac{\text{Matching Core Skills}}{\text{Total Required Core Skills}} \times 0.7\right) + \left(\frac{\text{Matching Secondary Skills}}{\text{Total Secondary Skills}} \times 0.3\right)$$
  - Returns:
    - Target job roles sorted by match score.
    - Matching skills (user has).
    - Missing skills (user lacks).
    - Top 3 skills to learn next to maximize hireability.
    - Relevant hiring companies for that role.

---

## 6. Optional AI Integration Strategy

AI will **not** be a blocker to running the application. It acts as an enhancement layer:

| Feature Area | Default Rule-Based System (Phase 1) | Optional AI Augmentation (Phase 2) |
|---|---|---|
| **Skill Extraction** | Exact & synonym dictionary matching | Contextual extraction of unlisted emerging tools |
| **Bullet Analysis** | Regex check for numbers and action verbs | LLM generates dynamic rewritten bullet points |
| **Feedback** | Pre-written rule-triggered recommendations | Context-aware personalized executive summary |
| **Job Fit Reason** | Deterministic template based on matched skills | Conversational summary explaining career trajectory fit |

---

## 7. Database Schemas (MongoDB / Mongoose)

### `User`
```javascript
{
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profile: {
    targetRoles: [String],
    preferredLocation: String,
    workType: { type: String, enum: ['Remote', 'Hybrid', 'Onsite', 'Any'], default: 'Any' },
    experienceLevel: { type: String, enum: ['Entry', 'Mid', 'Senior'], default: 'Entry' },
    salaryExpectation: Number
  },
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  createdAt: { type: Date, default: Date.now }
}
```

### `Resume`
```javascript
{
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: String,
  fileOriginalName: String,
  fileType: { type: String, enum: ['pdf', 'docx', 'txt'] },
  fileSize: Number,
  filePath: String,
  isPrimary: { type: Boolean, default: false },
  parsedData: {
    name: String,
    email: String,
    phone: String,
    links: [String],
    skills: [String],
    education: [{ institution: String, degree: String, year: String }],
    experience: [{ company: String, role: String, duration: String, bullets: [String] }],
    projects: [{ title: String, description: String, techStack: [String] }]
  },
  analysis: {
    overallScore: Number,
    atsScore: Number,
    strengths: [String],
    weaknesses: [String],
    missingSkills: [String],
    formattingIssues: [String],
    grammarIssues: [String]
  },
  createdAt: { type: Date, default: Date.now }
}
```

### `Job`
```javascript
{
  title: { type: String, required: true },
  domain: String, // e.g., Web Development, Data Science
  description: String,
  experienceLevel: { type: String, enum: ['Entry', 'Mid', 'Senior'] },
  requiredSkills: [String],
  secondarySkills: [String],
  relevantCompanies: [String],
  learningResources: [{ skill: String, recommendation: String }],
  createdAt: { type: Date, default: Date.now }
}
```

---

## 8. 2-Person College Team Task Division Recommendation

To prevent blocking each other and ensure a smooth git workflow, the project naturally splits between two developers:

| Area | Developer 1 Focus | Developer 2 Focus |
|---|---|---|
| **Primary Domain** | **Backend Engineering & Algorithms** | **Frontend Engineering & UI/UX** |
| **Modules Owned** | - Parser module (`pdf-parse`, `mammoth`)<br>- Analysis & ATS scoring engines<br>- Recommendations & match logic<br>- MongoDB schemas & seed data | - React application setup & components<br>- Upload, Dashboard, Analysis, & Job views<br>- State management & API integration<br>- UI polish, responsive design, charts |
| **Shared Work** | - Authentication & JWT routes<br>- API endpoint contract design | - Testing end-to-end flows<br>- Final capstone presentation & docs |
