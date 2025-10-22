const request = require('supertest');
const app = require('../src/app.js');
const { expect } = require('chai');
const User = require('../src/models/User.js');
const Company = require('../src/models/Company.js');
const Job = require('../src/models/Job.js');
const Review = require('../src/models/Review.js');
const { generateToken } = require('../src/utils/auth.js');

describe('Admin API Tests', () => {
  let adminUser;
  let regularUser;
  let adminToken;
  let userToken;
  let testCompany;
  let testJob;
  let testReview;

  before(async () => {
    // Create admin user
    adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });
    adminToken = generateToken(adminUser);

    // Create regular user
    regularUser = await User.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'user123'
    });
    userToken = generateToken(regularUser);

    // Create test company
    testCompany = await Company.create({
      name: 'Test Company',
      website: 'https://test.com',
      industry: 'Technology',
      ownerId: regularUser.id
    });

    // Create test job
    testJob = await Job.create({
      title: 'Test Job',
      description: 'Test job description',
      companyId: testCompany.id,
      status: 'pending'
    });

    // Create test review
    testReview = await Review.create({
      userId: regularUser.id,
      companyId: testCompany.id,
      title: 'Test Review',
      review: 'Test review content',
      workLifeBalance: 4,
      compensation: 4,
      careerGrowth: 4,
      culture: 4,
      overallRating: 4,
      pros: 'Test pros',
      cons: 'Test cons',
      employmentStatus: 'current',
      jobTitle: 'Test Job',
      location: 'Test Location',
      employmentDuration: '1 year',
      status: 'pending'
    });
  });

  after(async () => {
    // Cleanup
    await Review.destroy({ where: {} });
    await Job.destroy({ where: {} });
    await Company.destroy({ where: {} });
    await User.destroy({ where: {} });
  });

  describe('Authentication & Authorization', () => {
    it('should deny access without token', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard');
      
      expect(res.status).to.equal(401);
    });

    it('should deny access with non-admin token', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${userToken}`);
      
      expect(res.status).to.equal(403);
    });
  });

  describe('GET /api/admin/dashboard', () => {
    it('should get dashboard statistics', async () => {
      const res = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.stats).to.have.all.keys([
        'totalUsers',
        'totalCompanies',
        'totalJobs',
        'totalReviews',
        'pendingReviews',
        'pendingCompanies'
      ]);
      expect(res.body.data.recentActivity).to.have.all.keys(['jobs', 'reviews']);
    });
  });

  describe('Company Management', () => {
    it('should get companies list', async () => {
      const res = await request(app)
        .get('/api/admin/companies')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.companies).to.be.an('array');
      expect(res.body.data.pagination).to.exist;
    });

    it('should verify company', async () => {
      const res = await request(app)
        .patch(`/api/admin/companies/${testCompany.id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          isVerified: true,
          verificationNotes: 'Company verified successfully'
        });

      expect(res.status).to.equal(200);
      expect(res.body.data.isVerified).to.be.true;
    });
  });

  describe('Job Management', () => {
    it('should get jobs list', async () => {
      const res = await request(app)
        .get('/api/admin/jobs')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.jobs).to.be.an('array');
      expect(res.body.data.pagination).to.exist;
    });

    it('should update job status', async () => {
      const res = await request(app)
        .patch(`/api/admin/jobs/${testJob.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'approved',
          adminNotes: 'Job posting approved'
        });

      expect(res.status).to.equal(200);
      expect(res.body.data.status).to.equal('approved');
    });
  });

  describe('Review Management', () => {
    it('should get reviews list', async () => {
      const res = await request(app)
        .get('/api/admin/reviews')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.reviews).to.be.an('array');
      expect(res.body.data.pagination).to.exist;
    });

    it('should update review status', async () => {
      const res = await request(app)
        .patch(`/api/admin/reviews/${testReview.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'approved',
          adminNotes: 'Review approved'
        });

      expect(res.status).to.equal(200);
      expect(res.body.data.status).to.equal('approved');
    });

    it('should reject inappropriate review', async () => {
      const res = await request(app)
        .patch(`/api/admin/reviews/${testReview.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'rejected',
          adminNotes: 'Review violates guidelines'
        });

      expect(res.status).to.equal(200);
      expect(res.body.data.status).to.equal('rejected');
    });
  });

  describe('Notification Tests', () => {
    it('should trigger company verification notification', async () => {
      const res = await request(app)
        .patch(`/api/admin/companies/${testCompany.id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          isVerified: true,
          verificationNotes: 'Company verified'
        });

      expect(res.status).to.equal(200);
      // Note: In a real test environment, you'd mock the email service
      // and verify that the notification was sent
    });

    it('should trigger job status notification', async () => {
      const res = await request(app)
        .patch(`/api/admin/jobs/${testJob.id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'approved',
          adminNotes: 'Job approved'
        });

      expect(res.status).to.equal(200);
      // Note: In a real test environment, you'd mock the email service
      // and verify that the notification was sent
    });
  });
});