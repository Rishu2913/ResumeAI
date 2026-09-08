# ResumeAI — Project Specification

## 1. Project Overview

**Project Name:** ResumeAI  
**Tagline:** Intelligent Resume Analysis & Job Recommendation Web Application  
**Target Environment:** College Capstone / Final Year Project (2-person development team)  

### Purpose & Vision
Job seekers often struggle to understand why their resumes fail to pass Applicant Tracking Systems (ATS) or why they do not get interview callbacks. ResumeAI solves this problem by providing an automated, intelligent platform that:
1. Analyzes candidate resumes across structure, content, and ATS compliance.
2. Identifies strengths, weaknesses, missing skills, and formatting red flags.
3. Recommends tailored job roles, explains the exact match rationale, and outlines actionable skill paths to bridge qualification gaps.

The system is designed with a **rule-based foundation first**, ensuring deterministic, reliable, and cost-free analysis, with a phased pathway to incorporate **AI-powered enhancements** where they provide real analytical value.

---

## 2. Core Features Breakdown

### 2.1 Resume Analyzer

#### Upload & Format Support
- Initial multi-format file upload support:
  - **PDF** (`.pdf`)
  - **Microsoft Word** (`.docx`)
  - **Plain Text** (`.txt`)
- Client-side validation for file type and size constraints (e.g., max 5 MB).
- Secure server-side storage and parsing pipeline.

#### Information Extraction (Parsing)
- **Contact Details:** Name, email, phone number, LinkedIn, GitHub, and portfolio links.
- **Skills Extraction:** Technical skills, soft skills, frameworks, tools, and domain proficiencies matched against a comprehensive taxonomy.
- **Education Extraction:** Degrees, institutions, graduation years, and GPA/percentages.
- **Experience Extraction:** Job titles, employers, employment dates, and bulleted accomplishment descriptions.
- **Projects Extraction:** Project titles, descriptions, technologies used, and associated links.

#### Scoring & Evaluation
- **Resume Quality Score (0–100):** Weighted assessment based on content depth, quantifiable impact metrics, section completeness, and readability.
- **ATS Compatibility Score (0–100):** Specific evaluation of ATS-friendly layouts, standard section headers, clean text flow, font/symbol complexity, and keyword density.
- **Missing Skills Identification:** Highlighting high-demand skills missing in the candidate's chosen domain.

#### Actionable Feedback & Suggestions
- **Grammar & Phrasing Suggestions:** Detection of passive voice, weak action verbs, and repetitive phrasing.
- **Formatting Suggestions:** Alerts on non-standard headings, complex tables/multi-columns that break parsers, and missing standard sections.
- **Overall Improvement Suggestions:** Specific, prioritized recommendations to improve bullet points (e.g., applying the Google X-Y-Z formula: *"Accomplished [X], as measured by [Y], by doing [Z]"*).

---

### 2.2 Job Recommendation Engine

#### Role Recommendations
- Suggests suitable career roles based on extracted skills, experience level, and user preferences.
- Categorized recommendations (e.g., *Best Match*, *Stretch Role*, *Adjacent Transition Role*).

#### Match Transparency & Gap Analysis
- **"Why You Match":** Clear rationale for each recommendation based on overlapping competencies.
- **Matching Skills:** Visual badges showcasing skills the user already possesses that match the target role.
- **Missing Skills:** Clear list of prerequisite or preferred skills the user lacks for that specific role.
- **Learning Recommendations:** Recommended topics, certifications, or technologies to learn next to become competitive.
- **Relevant Companies:** Curated list of companies and industry sectors actively hiring for the matched profile.

#### Future Expansion
- Integration with external job search APIs (e.g., Adzuna, JSearch/RapidAPI, or LinkedIn/Indeed scraping) to display live job openings.

---

### 2.3 User & Profile Management

#### Authentication & Security
- User registration and login using secure password hashing (bcrypt) and session management (JWT).
- Protected API routes and authenticated frontend views.

#### User Profile & Preferences
- **Personal Details:** Name, email, headline/bio, social profiles.
- **Career Preferences:**
  - Target / preferred job roles (e.g., Full Stack Developer, Data Analyst)
  - Preferred job locations (cities, regions)
  - Work type preference: *Remote*, *Hybrid*, or *On-site*
  - Experience level: *Entry Level / Fresher*, *Mid Level*, *Senior Level*
  - Salary expectations (currency, range)

#### Resume History & Management
- Ability to upload, store, and manage **multiple resumes** (e.g., a software engineering version vs. a data science version).
- Version history tracking changes in resume scores over time.
- Set a "Primary Resume" for default job recommendations.

#### Saved Jobs & Dashboard
- **Saved Roles & Bookmarks:** Ability to save roles and track personal application status.
- **Central Dashboard:**
  - Quick overview of primary resume score and ATS score.
  - Snapshot of top job role matches.
  - Skill coverage radar / summary.
  - Recent activity and score history graph.

---

## 3. Project Success Criteria (College Evaluation Focus)

1. **Deterministic Accuracy:** The rule-based parser must reliably extract standard sections and technical skills from typical college and early-career resumes.
2. **Speed & Usability:** Instantaneous or near real-time feedback upon document upload.
3. **Clean Codebase:** Separation of concerns allowing independent development and evaluation of frontend, backend, and analysis heuristics.
4. **Demonstrable Value:** A student or job applicant should be able to upload a raw resume, view concrete improvements, apply them, and see an increased score.
