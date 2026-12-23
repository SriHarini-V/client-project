# HireHub Job Portal — Presentation Walkthrough Script

**Target length:** 4–6 minutes  
**Recording:** Start screen recording before the introduction. Keep the browser and editor visible. Do not show `.env` values, passwords, tokens, or private resume contents.

## 1. Introduction (20–30 seconds)
“Hello, this is my Week 4 final presentation for the HireHub Job Portal. It is a full-stack job portal built with React, Node.js, Express and PostgreSQL. It supports job seekers, employers and administrators.”

## 2. Show the application and role-based access (45–60 seconds)
- Open the running application.
- Show the home page and Find Jobs page.
- Explain that users sign in with JWT-based authentication.
- Briefly show the account role used for the walkthrough. Do not reveal passwords or tokens.

## 3. Employer workflow and rich-text editor (45–60 seconds)
- Sign in as an employer.
- Open **For employers**.
- Show the job form and rich-text editor toolbar.
- Demonstrate bold text and a bullet list in a job description.
- Publish the job and show it in the job listings.
- Open its detail page and show that the formatted description renders.

## 4. Job-seeker workflow and resume upload (45–60 seconds)
- Sign out and sign in as a job seeker.
- Open the job and apply using a sample resume file.
- Explain that the backend accepts PDF, DOC and DOCX files up to 5 MB and stores them on disk.
- Show the application confirmation. Use only a sample resume with no personal information.

## 5. Employer/admin application management (45–60 seconds)
- Sign in as the employer and open the application workspace.
- Select the job, choose a status filter and load applications.
- Change an application status and demonstrate the resume download.
- If showing the admin role, use an admin account created with the documented `make-admin` command. Explain that admins can review applications across jobs.

## 6. Pagination and code structure (45–60 seconds)
- Open Find Jobs and show the Previous/Next pagination controls (create enough sample jobs to have multiple pages).
- Briefly show the project folders: `frontend/` and `backend/`.
- Mention the PostgreSQL schema, API routes/controllers, tests, `.env.example` files and Docker Compose configuration.

## 7. Closing (15–20 seconds)
“During this project I learned how frontend, backend APIs, authentication, database persistence, file uploads and validation work together. With more time, I would add cloud resume storage, malware scanning, rate limiting, stronger end-to-end tests and production deployment. Thank you.”

## Before recording
- Start the app using the instructions in the project README and verify the database health endpoint.
- Have test accounts ready for employer, job seeker and admin.
- Prepare at least 7 jobs if you want to demonstrate pagination (the page size is 6).
- Prepare a harmless sample PDF/DOCX resume.
- Do not claim a public deployment unless you have a working public URL.
- Save the recording and upload it to Drive, then paste a shareable link in the milestone submission.
