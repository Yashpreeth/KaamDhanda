import { rest } from 'msw';
import { setupServer } from 'msw/node';

// Mock API handlers
export const handlers = [
  // Auth endpoints
  rest.post('/api/auth/login', (req, res, ctx) => {
    const { email, password } = req.body;
    if (email && password) {
      return res(
        ctx.status(200),
        ctx.json({
          token: 'mock-jwt-token',
          user: {
            id: 1,
            email,
            firstName: 'Test',
            lastName: 'User',
            role: 'candidate'
          }
        })
      );
    }
    return res(
      ctx.status(400),
      ctx.json({ error: 'Invalid credentials' })
    );
  }),

  // Job endpoints
  rest.get('/api/jobs', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        jobs: [
          {
            id: 1,
            title: 'Software Engineer',
            company: 'Tech Corp',
            location: 'Remote',
            type: 'Full-time'
          }
        ],
        totalCount: 1,
        currentPage: 1,
        totalPages: 1
      })
    );
  }),

  // Profile endpoints
  rest.get('/api/auth/profile', (req, res, ctx) => {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return res(
        ctx.status(401),
        ctx.json({ error: 'Unauthorized' })
      );
    }
    return res(
      ctx.status(200),
      ctx.json({
        id: 1,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: 'candidate'
      })
    );
  })
];

// Setup MSW server with handlers
export const server = setupServer(...handlers);