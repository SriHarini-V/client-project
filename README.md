# HireHub Job Portal — Week 3 update

This repository keeps the existing React/Vite frontend and Express/PostgreSQL backend and adds the Week 3 UI and deployment files.

## Week 3 changes

- Jobs page now requests database-backed jobs from `GET /api/jobs?page=1&limit=6&search=...` and displays server pagination controls. If the API is offline, it shows the existing local sample listings and a notice.
- Employer page now includes an application workspace. Enter an employer JWT and one of your job IDs to call `GET /api/applications/jobs/:jobId?status=...`; update an application using the existing protected PATCH endpoint.
- Added Dockerfiles, Nginx API proxy, and Docker Compose for PostgreSQL, backend, and frontend.
- Existing authentication, resume upload, job creation API, database tables, and backend status-filter logic are retained.

## Run locally (no Docker required)

Requires Node.js 20+ and PostgreSQL 14+ (the installer from postgresql.org includes pgAdmin and `psql`).

1. Create a database named `hirehub_db`: in pgAdmin, right-click **Databases** > **Create** > **Database**, or run `createdb -U postgres hirehub_db`.
2. Load the tables: in pgAdmin, open the **Query Tool** on `hirehub_db`, open `backend/schema.sql` and execute it, or run `psql -U postgres -d hirehub_db -f backend/schema.sql`.
3. Copy `backend/.env.example` to `backend/.env` and fill it in (see below).
4. In a terminal: `cd backend`, `npm install`, then `npm run dev`.
5. In another terminal: `cd frontend`, `npm install`, then `npm run dev`.
6. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Vite dev server proxies `/api` to `http://localhost:5000`.

### `.env` setup

There are two separate files. `backend/.env` is used when running locally; the root `.env` is used only by Docker Compose.

| Variable (`backend/.env`) | Example | Meaning |
|---|---|---|
| `PORT` | `5000` | API port |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port (`5433` to use the Compose database) |
| `DB_USER` | `postgres` | PostgreSQL user |
| `DB_PASSWORD` | your password | Password set when installing PostgreSQL |
| `DB_NAME` | `hirehub_db` | Database name |
| `JWT_SECRET` | long random string | Signs login tokens |

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

## Docker Compose

Docker Desktop is required. Copy the root `.env.example` to `.env`, set a local DB password and JWT secret, then run `docker compose up --build`. Open `http://localhost:8080`; API health is `http://localhost:5000/api/health`.

The Compose PostgreSQL service uses a named volume and loads `backend/schema.sql` automatically the first time the volume is created. It is exposed on host port `5433`; inside Compose the backend connects to `postgres:5432`. A changed `DB_PASSWORD` does not apply to an existing volume. To reset its database completely, stop the stack and run `docker compose down -v` (this deletes local database data).

## Employer application filter

Register/login as an employer using the existing API. Paste the returned JWT in the Employer Workspace and enter a job ID owned by that employer. The backend checks ownership and JWT role before returning applications. The status filter options are `pending`, `reviewed`, `shortlisted`, and `rejected`.

## Verification

From `backend/`:

- `npm test` runs the Jest/Supertest unit tests with a mocked database (no PostgreSQL needed).
- `npm run test:integration` runs the full register, login, job, apply and review flow against the PostgreSQL server in `backend/.env`. It uses a temporary schema and removes it afterwards.

## Notes

- The project uses PostgreSQL (migrated from MySQL). Records in an old MySQL database are not copied automatically.
- Docker Compose files are provided but must be run on a machine with Docker Desktop installed to validate deployment.
- Do not commit `.env`, JWT tokens, passwords, or uploaded resumes.
