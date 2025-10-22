const request = require('supertest');
const app = require('../src/app.js');
const { expect } = require('chai');
const Company = require('../src/models/Company.js');
const User = require('../src/models/User.js');
const { generateToken } = require('../src/utils/auth.js');

describe('Company API Tests', () => {
  let testUser;
  let testCompany;
  let authToken;

  before(async () => {
    // Create test user
    testUser = await User.create({
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123'
    });

    authToken = generateToken(testUser);
  });

  after(async () => {
    // Cleanup
    await Company.destroy({ where: {} });
    await User.destroy({ where: {} });
  });

  describe('POST /api/companies', () => {
    it('should create a new company', async () => {
      const companyData = {
        name: 'Test Company',
        website: 'https://testcompany.com',
        industry: 'Technology',
        size: '51-200',
        founded: '2020',
        description: 'A test company description',
        location: 'Test City, Test Country'
      };

      const res = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${authToken}`)
        .send(companyData);

      expect(res.status).to.equal(201);
      expect(res.body.data).to.have.property('name', companyData.name);
      expect(res.body.data).to.have.property('isVerified', false);
      
      testCompany = res.body.data;
    });

    it('should not create company with invalid data', async () => {
      const invalidData = {
        name: '', // Invalid: empty name
        website: 'not-a-url',
        industry: 'Technology'
      };

      const res = await request(app)
        .post('/api/companies')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData);

      expect(res.status).to.equal(400);
    });
  });

  describe('GET /api/companies', () => {
    it('should get all companies', async () => {
      const res = await request(app)
        .get('/api/companies');

      expect(res.status).to.equal(200);
      expect(res.body.data).to.be.an('array');
    });

    it('should filter companies by industry', async () => {
      const res = await request(app)
        .get('/api/companies')
        .query({ industry: 'Technology' });

      expect(res.status).to.equal(200);
      expect(res.body.data).to.be.an('array');
      res.body.data.forEach(company => {
        expect(company.industry).to.equal('Technology');
      });
    });
  });

  describe('GET /api/companies/:id', () => {
    it('should get company by ID', async () => {
      const res = await request(app)
        .get(`/api/companies/${testCompany.id}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.id).to.equal(testCompany.id);
    });

    it('should return 404 for non-existent company', async () => {
      const res = await request(app)
        .get('/api/companies/00000000-0000-0000-0000-000000000000');

      expect(res.status).to.equal(404);
    });
  });

  describe('PUT /api/companies/:id', () => {
    it('should update company details', async () => {
      const updateData = {
        description: 'Updated company description',
        size: '201-500'
      };

      const res = await request(app)
        .put(`/api/companies/${testCompany.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);

      expect(res.status).to.equal(200);
      expect(res.body.data.description).to.equal(updateData.description);
      expect(res.body.data.size).to.equal(updateData.size);
    });

    it('should not update company without authorization', async () => {
      const res = await request(app)
        .put(`/api/companies/${testCompany.id}`)
        .send({ description: 'Unauthorized update' });

      expect(res.status).to.equal(401);
    });
  });

  describe('POST /api/companies/:id/verify', () => {
    let adminUser;
    let adminToken;

    before(async () => {
      adminUser = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      });

      adminToken = generateToken(adminUser);
    });

    it('should verify company with admin rights', async () => {
      const res = await request(app)
        .post(`/api/companies/${testCompany.id}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isVerified: true });

      expect(res.status).to.equal(200);
      expect(res.body.data.isVerified).to.be.true;
    });

    it('should not verify company without admin rights', async () => {
      const res = await request(app)
        .post(`/api/companies/${testCompany.id}/verify`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ isVerified: true });

      expect(res.status).to.equal(403);
    });
  });

  describe('GET /api/companies/:id/stats', () => {
    it('should get company statistics', async () => {
      const res = await request(app)
        .get(`/api/companies/${testCompany.id}/stats`);

      expect(res.status).to.equal(200);
      expect(res.body.data).to.have.property('totalJobs');
      expect(res.body.data).to.have.property('totalReviews');
      expect(res.body.data).to.have.property('averageRating');
    });
  });
});