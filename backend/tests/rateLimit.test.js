import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/index.js';
import { generateToken } from '../src/utils/auth.js';

describe('Rate Limiting', () => {
  let user, token;

  beforeEach(async () => {
    user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });

    token = generateToken(user);
  });

  describe('Authentication Rate Limiting', () => {
    it('should block too many login attempts', async () => {
      const attempts = 6; // More than the limit
      const responses = await Promise.all(
        Array(attempts).fill().map(() =>
          request(app)
            .post('/api/auth/login')
            .send({
              email: 'test@example.com',
              password: 'wrongpassword'
            })
        )
      );

      // Last response should be rate limited
      expect(responses[responses.length - 1].status).toBe(429);
      expect(responses[responses.length - 1].body.message).toContain('Too many login attempts');
    });
  });

  describe('Review Submission Rate Limiting', () => {
    it('should block too many review submissions', async () => {
      const attempts = 6; // More than the limit
      const responses = await Promise.all(
        Array(attempts).fill().map(() =>
          request(app)
            .post('/api/reviews')
            .set('Authorization', `Bearer ${token}`)
            .send({
              companyId: 1,
              title: 'Test Review',
              content: 'Test content',
              rating: 4
            })
        )
      );

      // Last response should be rate limited
      expect(responses[responses.length - 1].status).toBe(429);
      expect(responses[responses.length - 1].body.message).toContain('Review limit reached');
    });
  });

  describe('Job Posting Rate Limiting', () => {
    it('should block too many job postings', async () => {
      const attempts = 21; // More than the limit
      const responses = await Promise.all(
        Array(attempts).fill().map(() =>
          request(app)
            .post('/api/jobs')
            .set('Authorization', `Bearer ${token}`)
            .send({
              title: 'Test Job',
              description: 'Test description'
            })
        )
      );

      // Last response should be rate limited
      expect(responses[responses.length - 1].status).toBe(429);
      expect(responses[responses.length - 1].body.message).toContain('Job posting limit reached');
    });
  });

  describe('Appeal Submission Rate Limiting', () => {
    it('should block too many appeal submissions', async () => {
      const attempts = 4; // More than the limit
      const responses = await Promise.all(
        Array(attempts).fill().map(() =>
          request(app)
            .post('/api/appeals')
            .set('Authorization', `Bearer ${token}`)
            .send({
              reviewId: 1,
              reason: 'Test reason'
            })
        )
      );

      // Last response should be rate limited
      expect(responses[responses.length - 1].status).toBe(429);
      expect(responses[responses.length - 1].body.message).toContain('Appeal limit reached');
    });
  });

  describe('Application Submission Rate Limiting', () => {
    it('should block too many job applications', async () => {
      const attempts = 51; // More than the limit
      const responses = await Promise.all(
        Array(attempts).fill().map(() =>
          request(app)
            .post('/api/jobs/1/apply')
            .set('Authorization', `Bearer ${token}`)
            .send({
              coverLetter: 'Test cover letter'
            })
        )
      );

      // Last response should be rate limited
      expect(responses[responses.length - 1].status).toBe(429);
      expect(responses[responses.length - 1].body.message).toContain('Application limit reached');
    });
  });

  describe('General API Rate Limiting', () => {
    it('should apply default rate limiting to other endpoints', async () => {
      const attempts = 101; // More than the default limit
      const responses = await Promise.all(
        Array(attempts).fill().map(() =>
          request(app)
            .get('/api/companies')
            .set('Authorization', `Bearer ${token}`)
        )
      );

      // Last response should be rate limited
      expect(responses[responses.length - 1].status).toBe(429);
      expect(responses[responses.length - 1].body.message).toContain('Too many requests');
    });
  });

  describe('Rate Limit Headers', () => {
    it('should include rate limit headers in responses', async () => {
      const response = await request(app)
        .get('/api/companies')
        .set('Authorization', `Bearer ${token}`);

      expect(response.headers).toHaveProperty('x-ratelimit-limit');
      expect(response.headers).toHaveProperty('x-ratelimit-remaining');
      expect(response.headers).toHaveProperty('x-ratelimit-reset');
    });
  });
});