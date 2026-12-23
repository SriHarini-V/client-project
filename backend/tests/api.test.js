jest.mock('../config/db', () => ({
  query: jest.fn()
}));

const request = require('supertest');
const pool = require('../config/db');
const app = require('../app');

describe('HireHub API endpoints', () => {
  beforeEach(() => pool.query.mockReset());

  test('GET / returns API welcome message', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Welcome to HireHub API!');
  });

  test('GET /api/jobs returns paginated jobs from database', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{
        id: 1, title: 'Frontend Developer', company: 'HireHub',
        location: 'Hyderabad', job_type: 'Full-time'
      }] })
      .mockResolvedValueOnce({ rows: [{ total: 1 }] });

    const response = await request(app).get('/api/jobs?page=1&limit=10');
    expect(response.statusCode).toBe(200);
    expect(response.body.total).toBe(1);
    expect(response.body.jobs).toHaveLength(1);
    expect(response.body.jobs[0].title).toBe('Frontend Developer');
  });

  test.each(['abc', '1abc', '0', '99999999999'])('GET /api/jobs/%s returns 404 without querying', async (id) => {
    const response = await request(app).get(`/api/jobs/${id}`);
    expect(response.statusCode).toBe(404);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('GET /api/health reports PostgreSQL', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ currentTime: '2026-01-01T00:00:00Z' }] });
    const response = await request(app).get('/api/health');
    expect(response.body.database).toBe('PostgreSQL Connected');
  });
});
