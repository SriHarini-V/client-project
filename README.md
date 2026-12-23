# HireHub Job Portal — Week 4 final delivery

React/Vite frontend, Express API and PostgreSQL database.

**Features:** JWT login with job seeker, employer and admin roles; job posting with a rich-text editor; resume upload and protected download; application status filters; job search and pagination.

## Quick start with Docker

1. Install and open Docker Desktop.
2. Copy `.env.example` to `.env` and replace both values (use letters and numbers).
3. Run `docker compose up --build`.
4. Open http://localhost:8080

## Demo steps

1. Sign up as an **employer**, open **For employers**, and post a job with some bold text and bullets.
2. Log out, sign up as a **job seeker**, open **Find jobs**, open the job and upload a resume.
3. Log in as the employer, choose the job, filter applications, change the status and download the resume.
4. Admin (optional): register a normal account, then run `docker compose exec backend npm run make-admin -- you@example.com` (without Docker: `cd backend` and `npm run make-admin -- you@example.com`). Log in again. Admins can review applications for every job.
5. Pagination appears once there are more than 6 jobs.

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

## Verification

From `backend/`:

- `npm test` runs the Jest/Supertest unit tests with a mocked database (no PostgreSQL needed).
- `npm run test:integration` runs the full register, login, job, apply and review flow against the PostgreSQL server in `backend/.env`. It uses a temporary schema and removes it afterwards.

## Notes

- The project uses PostgreSQL (migrated from MySQL). Records in an old MySQL database are not copied automatically.
- Checked on 21 Dec 2026: unit tests, PostgreSQL 16 integration tests, frontend build, and a browser walkthrough on the Vite dev server. Docker Compose and Nginx were NOT run, and nothing is deployed.
- Before production: HTTPS, rate limiting, resume content and malware checks.
- Docker Compose files are provided but must be run on a machine with Docker Desktop installed to validate deployment.
- Do not commit `.env`, JWT tokens, passwords, or uploaded resumes.
