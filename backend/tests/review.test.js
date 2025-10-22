import request from 'supertest';
import app from '../src/app.js';
import { User, Company, Review } from '../src/models/index.js';
import { generateToken } from '../src/utils/auth.js';

describe('Review Management System', () => {
  let user, company, authToken;

  beforeEach(async () => {
    // Create test user
    user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'user'
    });

    // Create test company
    company = await Company.create({
      name: 'Test Company',
      industry: 'Technology',
      description: 'A test company'
    });

    authToken = generateToken(user);
  });

  describe('POST /api/reviews', () => {
    it('should create a new review', async () => {
      const reviewData = {
        companyId: company.id,
        rating: 4,
        title: 'Great workplace',
        content: 'Excellent work environment and culture',
        pros: 'Good benefits, friendly team',
        cons: 'Limited parking space'
      };

      const response = await request(app)
        .post('/api/reviews')
        .set('Authorization', `Bearer ${authToken}`)
        .send(reviewData);

      expect(response.status).toBe(201);
      expect(response.body.review).toHaveProperty('id');
      expect(response.body.review.rating).toBe(4);
      expect(response.body.review.userId).toBe(user.id);
    });

    it('should not create review without authentication', async () => {
      const reviewData = {
        companyId: company.id,
        rating: 4,
        title: 'Great workplace',
        content: 'Test content'
      };

      const response = await request(app)
        .post('/api/reviews')
        .send(reviewData);

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/reviews/:id', () => {
    let review;

    beforeEach(async () => {
      review = await Review.create({
        userId: user.id,
        companyId: company.id,
        rating: 4,
        title: 'Initial Review',
        content: 'Initial content',
        pros: 'Initial pros',
        cons: 'Initial cons'
      });
    });

    it('should update an existing review', async () => {
      const updateData = {
        rating: 5,
        title: 'Updated Review',
        content: 'Updated content',
        pros: 'Updated pros',
        cons: 'Updated cons'
      };

      const response = await request(app)
        .put(`/api/reviews/${review.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);

      expect(response.status).toBe(200);
      expect(response.body.review.rating).toBe(5);
      expect(response.body.review.title).toBe('Updated Review');
    });

    it('should not allow updating another user\'s review', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123',
        role: 'user'
      });

      const otherUserToken = generateToken(otherUser);

      const response = await request(app)
        .put(`/api/reviews/${review.id}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ rating: 5 });

      expect(response.status).toBe(403);
    });
  });

  describe('DELETE /api/reviews/:id', () => {
    let review;

    beforeEach(async () => {
      review = await Review.create({
        userId: user.id,
        companyId: company.id,
        rating: 4,
        title: 'Review to Delete',
        content: 'Content to delete'
      });
    });

    it('should delete a review', async () => {
      const response = await request(app)
        .delete(`/api/reviews/${review.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);

      // Verify review is deleted
      const deletedReview = await Review.findByPk(review.id);
      expect(deletedReview).toBeNull();
    });

    it('should not allow deleting another user\'s review', async () => {
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123',
        role: 'user'
      });

      const otherUserToken = generateToken(otherUser);

      const response = await request(app)
        .delete(`/api/reviews/${review.id}`)
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(response.status).toBe(403);

      // Verify review still exists
      const existingReview = await Review.findByPk(review.id);
      expect(existingReview).not.toBeNull();
    });
  });

  describe('GET /api/reviews', () => {
    beforeEach(async () => {
      await Review.bulkCreate([
        {
          userId: user.id,
          companyId: company.id,
          rating: 4,
          title: 'Review 1',
          content: 'Content 1'
        },
        {
          userId: user.id,
          companyId: company.id,
          rating: 5,
          title: 'Review 2',
          content: 'Content 2'
        }
      ]);
    });

    it('should get all reviews for a company', async () => {
      const response = await request(app)
        .get(`/api/reviews?companyId=${company.id}`);

      expect(response.status).toBe(200);
      expect(response.body.reviews).toHaveLength(2);
    });

    it('should get reviews with pagination', async () => {
      const response = await request(app)
        .get(`/api/reviews?companyId=${company.id}&page=1&limit=1`);

      expect(response.status).toBe(200);
      expect(response.body.reviews).toHaveLength(1);
      expect(response.body).toHaveProperty('totalPages');
      expect(response.body).toHaveProperty('currentPage');
    });
  });
});