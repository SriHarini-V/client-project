# HireHub Job Portal — Week 3 update

This repository keeps the existing React/Vite frontend and Express/MySQL backend and adds the Week 3 UI and deployment files.

## Week 3 changes

- Jobs page now requests database-backed jobs from `GET /api/jobs?page=1&limit=6&search=...` and displays server pagination controls. If the API is offline, it shows the existing local sample listings and a notice.
- Employer page now includes an application workspace. Enter an employer JWT and one of your job IDs to call `GET /api/applications/jobs/:jobId?status=...`; update an application using the existing protected PATCH endpoint.
- Added Dockerfiles, Nginx API proxy, and Docker Compose for MySQL, backend, and frontend.
- Existing authentication, resume upload, job creation API, database schema, and backend status-filter logic are retained.

## Run locally with XAMPP (no Docker required)

1. Start MySQL in XAMPP.
2. Import `backend/schema.sql` in phpMyAdmin.
3. Copy `backend/.env.example` to `backend/.env` and set `DB_PASSWORD` and a strong `JWT_SECRET` if needed.
4. In a terminal: `cd backend`, `npm install`, then `npm run dev`.
5. In another terminal: `cd frontend`, `npm install`, then `npm run dev`.
6. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Vite dev server proxies `/api` to `http://localhost:5000`.

## Docker Compose

Docker Desktop is required. Copy the root `.env.example` to `.env`, set a local DB password and JWT secret, then run `docker compose up --build`. Open `http://localhost:8080`; API health is `http://localhost:5000/api/health`.

The Compose MySQL service uses a named volume. To reset its database completely, stop the stack and run `docker compose down -v` (this deletes local database data).

## Employer application filter

Register/login as an employer using the existing API. Paste the returned JWT in the Employer Workspace and enter a job ID owned by that employer. The backend checks ownership and JWT role before returning applications. The status filter options are `pending`, `reviewed`, `shortlisted`, and `rejected`.

## Verification

From `backend/`, run `npm test`. The existing Jest/Supertest suite includes a mocked database test for paginated `GET /api/jobs`. Separately verify real persistence using the `/api/health` endpoint and your XAMPP MySQL database. Do not treat mocked tests as proof of live database persistence.

## Notes

- This project uses MySQL, matching the existing backend and XAMPP setup. If the mentor specifically requires PostgreSQL, confirm whether MySQL is accepted or migrate before final submission.
- Docker Compose files are provided but must be run on a machine with Docker Desktop installed to validate deployment.
- Do not commit `.env`, JWT tokens, passwords, or uploaded resumes.
