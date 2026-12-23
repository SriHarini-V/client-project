require('dotenv').config();
const fs = require('fs');
const path = require('path');
const request = require('supertest');

const run = process.env.RUN_INTEGRATION ? describe : describe.skip;

run('HireHub with a real PostgreSQL database', () => {
  const schema = `hirehub_test_${Date.now()}`;
  const uploads = path.join(__dirname, '..', 'uploads');
  let app; let pool; let before;
  let employer; let other; let seeker; let jobId; let applicationId;

  const bearer = (token) => ({ Authorization: `Bearer ${token}` });
  const account = async (name, role) => {
    const email = `${name}@example.com`;
    const created = await request(app).post('/api/auth/register')
      .send({ name, email, password: 'password123', role });
    expect(created.status).toBe(201);
    expect(created.body.user.id).toEqual(expect.any(Number));
    const login = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
    expect(login.status).toBe(200);
    return login.body.token;
  };
  const apply = () => request(app).post(`/api/applications/jobs/${jobId}/apply`)
    .set(bearer(seeker)).attach('resume', Buffer.from('%PDF-1.4 test'), 'resume.pdf');

  beforeAll(async () => {
    process.env.PGOPTIONS = `-c search_path=${schema}`;
    process.env.JWT_SECRET = 'integration-test-secret';
    app = require('../app');
    pool = require('../config/db');
    before = new Set(fs.existsSync(uploads) ? fs.readdirSync(uploads) : []);
    await pool.query(`CREATE SCHEMA ${schema}`);
    const sql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
    await pool.query(sql);
    await pool.query(sql); // the schema must be safe to run twice
  });

  afterAll(async () => {
    for (const file of fs.readdirSync(uploads)) {
      if (!before.has(file)) fs.unlinkSync(path.join(uploads, file));
    }
    await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await pool.end();
  });

  test('health check', async () => {
    const response = await request(app).get('/api/health');
    expect(response.body).toMatchObject({ status: 'OK', database: 'PostgreSQL Connected' });
    expect(response.body.time).toBeTruthy();
  });

  test('register, login and duplicate email', async () => {
    employer = await account('employer', 'employer');
    other = await account('other', 'employer');
    seeker = await account('seeker', 'job_seeker');
    const duplicate = await request(app).post('/api/auth/register')
      .send({ name: 'x', email: 'SEEKER@example.com', password: 'password123', role: 'job_seeker' });
    expect(duplicate.status).toBe(409);
  });

  test('create, view, search and paginate jobs', async () => {
    for (const title of ['React Developer', 'Data Analyst']) {
      const response = await request(app).post('/api/jobs').set(bearer(employer))
        .send({ title, company: 'Acme', location: 'Chennai', description: 'Work' });
      expect(response.status).toBe(201);
      expect(response.body.job.title).toBe(title);
      jobId = response.body.job.id;
    }
    expect((await request(app).get(`/api/jobs/${jobId}`)).body.job.id).toBe(jobId);
    expect((await request(app).get('/api/jobs/999999')).status).toBe(404);

    const search = await request(app).get('/api/jobs?search=REACT');
    expect(search.body.total).toBe(1);
    expect(search.body.jobs[0].title).toBe('React Developer');
    expect((await request(app).get('/api/jobs?search=chennai')).body.total).toBe(2);

    const page2 = await request(app).get('/api/jobs?page=2&limit=1');
    expect(page2.body).toMatchObject({ total: 2, totalPages: 2, page: 2 });
    expect(page2.body.jobs[0].title).toBe('React Developer');
  });

  test('apply with a resume, once only', async () => {
    const first = await apply();
    expect(first.status).toBe(201);
    applicationId = first.body.applicationId;
    expect((await apply()).status).toBe(409);
    const mine = await request(app).get('/api/applications/my').set(bearer(seeker));
    expect(mine.body.applications).toHaveLength(1);
    expect(mine.body.applications[0]).toMatchObject({ job_id: jobId, status: 'pending', company: 'Acme' });
  });

  test('employer lists, filters and updates applications', async () => {
    const list = (query = '', token = employer) => request(app)
      .get(`/api/applications/jobs/${jobId}${query}`).set(bearer(token));
    const update = (id, token = employer) => request(app)
      .patch(`/api/applications/${id}/status`).set(bearer(token)).send({ status: 'shortlisted' });

    expect((await list()).body.applications[0].applicant_email).toBe('seeker@example.com');
    expect((await list('', other)).status).toBe(404);
    expect((await update(applicationId, other)).status).toBe(404);
    expect((await update('abc')).status).toBe(404);
    expect((await update(applicationId)).status).toBe(200);
    expect((await update(applicationId)).status).toBe(200); // unchanged value still succeeds
    expect((await list('?status=shortlisted')).body.applications).toHaveLength(1);
    expect((await list('?status=pending')).body.applications).toHaveLength(0);
    expect((await list('?status=bad')).status).toBe(400);
  });

  test('admin filters any job, resume download is protected, HTML is sanitized', async () => {
    await account('boss', 'job_seeker');
    await pool.query("UPDATE users SET role = 'admin' WHERE email = 'boss@example.com'");
    const admin = (await request(app).post('/api/auth/login').send({ email: 'boss@example.com', password: 'password123' })).body.token;
    const list = await request(app).get(`/api/applications/jobs/${jobId}?status=shortlisted`).set(bearer(admin));
    expect(list.body.applications).toHaveLength(1);
    const resume = (token) => request(app).get(`/api/applications/${applicationId}/resume`).set(bearer(token));
    expect((await resume(employer)).status).toBe(200);
    expect((await resume(other)).status).toBe(404);
    expect((await resume(seeker)).status).toBe(403);
    expect((await request(app).post('/api/jobs').set(bearer(seeker)).send({})).status).toBe(403);
    const job = await request(app).post('/api/jobs').set(bearer(employer))
      .send({ title: 'X', company: 'Y', description: '<p onclick="a()"><b>Hi</b></p><script>bad()</script>' });
    expect(job.body.job.description).toBe('<p><b>Hi</b></p>');
  });
});
