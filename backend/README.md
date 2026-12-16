# HireHub Backend API

REST API for the HireHub Job Portal, built with Node.js, Express and MySQL (XAMPP).

## Features

- User registration and login with bcrypt password hashing and JWT authentication
- Role-based access for employers and job seekers
- Employer job creation
- Public job listing, search and pagination
- Job applications with resume upload to local disk
- Employer application listing, status filtering and status updates
- MySQL persistence
- Jest + Supertest endpoint tests

## Requirements

- Node.js 18+
- XAMPP with MySQL running
- phpMyAdmin (included with XAMPP)

## Setup

1. Start **MySQL** from XAMPP Control Panel.
2. Open `http://localhost/phpmyadmin`.
3. Import `schema.sql` (it creates the `hirehub_db` database and tables).
4. In this backend folder, copy `.env.example` to `.env`.
5. Update `.env` if your MySQL host, username or password differs. Keep `.env` private and do not commit it.
6. Install dependencies:

   ```bash
   npm install
   ```

7. Start the development server:

   ```bash
   npm run dev
   ```

8. Check `http://localhost:5000/api/health`. Expected response includes `"status":"OK"` and `"database":"MySQL Connected"`.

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
| GET | `/api/applications/jobs/:jobId` | Owning employer JWT | List applications (`?status=pending`) |
| PATCH | `/api/applications/:applicationId/status` | Owning employer JWT | Update status |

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

The test suite covers the root API endpoint and paginated job listing endpoint. The database is mocked for these automated endpoint tests; run the health endpoint separately to verify the live MySQL connection.

## Security notes

- Never commit `.env`, JWT secrets, uploaded resumes or `node_modules`.
- Replace the example JWT secret with a long random value for local use.
- This is an internship milestone implementation. Before production deployment, add rate limiting, stricter file-content validation, malware scanning, HTTPS, and private resume-download authorization.
