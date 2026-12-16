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
      .mockResolvedValueOnce([[{
        id: 1, title: 'Frontend Developer', company: 'HireHub',
        location: 'Hyderabad', job_type: 'Full-time'
      }]])
      .mockResolvedValueOnce([[{ total: 1 }]]);

    const response = await request(app).get('/api/jobs?page=1&limit=10');
    expect(response.statusCode).toBe(200);
    expect(response.body.total).toBe(1);
    expect(response.body.jobs).toHaveLength(1);
    expect(response.body.jobs[0].title).toBe('Frontend Developer');
  });
});
