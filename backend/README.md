# HireHub Backend API

REST API for the HireHub Job Portal, built with Node.js, Express and PostgreSQL.

## Features

- User registration and login with bcrypt password hashing and JWT authentication
- Role-based access for employers, job seekers and admins
- Employer job creation
- Public job listing, search and pagination
- Job applications with resume upload to local disk
- Employer application listing, status filtering and status updates
- PostgreSQL persistence (`pg`)
- Jest + Supertest endpoint tests

## Requirements

- Node.js 20+
- PostgreSQL 14+ running locally

## Setup

1. Create the database: `createdb -U postgres hirehub_db` (or use pgAdmin).
2. Load the tables from this folder: `psql -U postgres -d hirehub_db -f schema.sql` (or run `schema.sql` in the pgAdmin Query Tool).
3. Copy `.env.example` to `.env`.
4. Set `DB_PASSWORD` and `JWT_SECRET`, and adjust `DB_HOST`, `DB_PORT`, `DB_USER` or `DB_NAME` if your setup differs.
5. Keep `.env` private and do not commit it.
6. Install dependencies:

   ```bash
   npm install
   ```

7. Start the development server:

   ```bash
   npm run dev
   ```

8. Check `http://localhost:5000/api/health`. Expected response includes `"status":"OK"` and `"database":"PostgreSQL Connected"`.

## API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register employer or job seeker |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/jobs` | Public | Browse jobs (`?page=1&limit=10&search=react`) |
| GET | `/api/jobs/:id` | Public | View one job |
| POST | `/api/jobs` | Employer JWT | Create a job |
| POST | `/api/applications/jobs/:jobId/apply` | Job seeker JWT | Apply with `resume` file |
| GET | `/api/applications/my` | Job seeker JWT | View own applications |
| GET | `/api/applications/jobs/:jobId` | Owning employer or admin JWT | List applications (`?status=pending`) |
| PATCH | `/api/applications/:applicationId/status` | Owning employer or admin JWT | Update status |
| GET | `/api/applications/:applicationId/resume` | Owning employer or admin JWT | Download resume |
| GET | `/api/jobs/mine` | Employer or admin JWT | Jobs the user can manage |

For protected routes, send header:

`Authorization: Bearer YOUR_JWT_TOKEN`

### Register example

```json
{
  "name": "Asha",
  "email": "asha@example.com",
  "password": "password123",
  "role": "employer"
}
```

Allowed public registration roles are `employer` and `job_seeker`. Admin accounts should be provisioned securely by an administrator, not through public registration.

### Create job example

```json
{
  "title": "Frontend Developer",
  "company": "HireHub",
  "location": "Hyderabad",
  "job_type": "Full-time",
  "salary": "₹4-6 LPA",
  "description": "Build and maintain web interfaces."
}
```

### Resume upload

Use `multipart/form-data` with field name `resume`. Accepted extensions: PDF, DOC, DOCX. Maximum file size: 5 MB. Files are stored in `uploads/`.

## Tests

Run:

```bash
npm test
```

These tests mock the database and cover the root, health, job listing and invalid-ID behaviour.

To test against a real PostgreSQL server (using the settings in `.env`):

```bash
npm run test:integration
```

This covers registration, login, jobs, search, pagination, resume upload and application review. It works in a temporary schema that is dropped afterwards, so the database user needs permission to create schemas.

## Security notes

- Never commit `.env`, JWT secrets, uploaded resumes or `node_modules`.
- Replace the example JWT secret with a long random value for local use.
- This is an internship milestone implementation. Before production deployment, add rate limiting, stricter file-content validation, malware scanning, HTTPS, and private resume-download authorization.
