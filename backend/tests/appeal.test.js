import request from 'supertest';
import app from '../src/app.js';
import { User, Company, Review, Appeal } from '../src/models/index.js';
import { generateToken } from '../src/utils/auth.js';

describe('Appeal System', () => {
  let user, company, review, authToken;

  beforeEach(async () => {
    // Create test user and company
    user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'user'
    });

    company = await Company.create({
      name: 'Test Company',
      industry: 'Technology',
      description: 'A test company'
    });

    // Create a review to appeal against
    review = await Review.create({
      userId: user.id,
      companyId: company.id,
      rating: 2,
      title: 'Negative Review',
      content: 'Content to appeal against'
    });

    authToken = generateToken(user);
  });

  describe('POST /api/appeals', () => {
    it('should create a new appeal', async () => {
      const appealData = {
        reviewId: review.id,
        reason: 'This review contains incorrect information',
        details: 'The stated facts are inaccurate'
      };

      const response = await request(app)
        .post('/api/appeals')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appealData);

      expect(response.status).toBe(201);
      expect(response.body.appeal).toHaveProperty('id');
      expect(response.body.appeal.status).toBe('pending');
      expect(response.body.appeal.reviewId).toBe(review.id);
    });

    it('should not create duplicate appeals for same review', async () => {
      const appealData = {
        reviewId: review.id,
        reason: 'Initial appeal',
        details: 'Initial details'
      };

      // Create first appeal
      await request(app)
        .post('/api/appeals')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appealData);

      // Try to create second appeal
      const response = await request(app)
        .post('/api/appeals')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appealData);

      expect(response.status).toBe(400);
    });
  });

  describe('PUT /api/appeals/:id', () => {
    let appeal, adminUser, adminToken;

    beforeEach(async () => {
      appeal = await Appeal.create({
        reviewId: review.id,
        reason: 'Test appeal',
        details: 'Test details',
        status: 'pending'
      });

      adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      });

      adminToken = generateToken(adminUser);
    });

    it('should allow admin to update appeal status', async () => {
      const updateData = {
        status: 'approved',
        adminResponse: 'Appeal approved after review'
      };

      const response = await request(app)
        .put(`/api/appeals/${appeal.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.appeal.status).toBe('approved');
      expect(response.body.appeal.adminResponse).toBe('Appeal approved after review');
    });

    it('should not allow non-admin users to update appeal status', async () => {
      const response = await request(app)
        .put(`/api/appeals/${appeal.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'approved' });

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/appeals', () => {
    beforeEach(async () => {
      await Appeal.bulkCreate([
        {
          reviewId: review.id,
          reason: 'Appeal 1',
          details: 'Details 1',
          status: 'pending'
        },
        {
          reviewId: review.id,
          reason: 'Appeal 2',
          details: 'Details 2',
          status: 'approved'
        }
      ]);
    });

    it('should get all appeals for an admin', async () => {
      const adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      });

      const adminToken = generateToken(adminUser);

      const response = await request(app)
        .get('/api/appeals')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.appeals).toHaveLength(2);
    });

    it('should get appeals for a specific review', async () => {
      const response = await request(app)
        .get(`/api/appeals?reviewId=${review.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.appeals).toHaveLength(2);
    });
  });
});