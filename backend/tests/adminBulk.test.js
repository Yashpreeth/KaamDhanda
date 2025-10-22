const request = require('supertest');
const app = require('../src/app.js');
const { expect } = require('chai');
const User = require('../src/models/User.js');
const Company = require('../src/models/Company.js');
const Job = require('../src/models/Job.js');
const Review = require('../src/models/Review.js');
const AdminActivity = require('../src/models/AdminActivity.js');
const { generateToken } = require('../src/utils/auth.js');
const { mockEmailService, restoreEmailService } = require('./helpers/emailMock.js');

describe('Admin Bulk Operations Tests', () => {
  let adminUser;
  let regularUser;
  let adminToken;
  let testCompanies;
  let testJobs;
  let testReviews;
  let emailMock;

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

    // Create test companies
    testCompanies = await Promise.all([
      Company.create({
        name: 'Test Company 1',
        website: 'https://test1.com',
        industry: 'Technology',
        ownerId: regularUser.id
      }),
      Company.create({
        name: 'Test Company 2',
        website: 'https://test2.com',
        industry: 'Finance',
        ownerId: regularUser.id
      })
    ]);

    // Create test jobs
    testJobs = await Promise.all([
      Job.create({
        title: 'Test Job 1',
        description: 'Description 1',
        companyId: testCompanies[0].id,
        status: 'pending'
      }),
      Job.create({
        title: 'Test Job 2',
        description: 'Description 2',
        companyId: testCompanies[1].id,
        status: 'pending'
      })
    ]);

    // Create test reviews
    testReviews = await Promise.all([
      Review.create({
        userId: regularUser.id,
        companyId: testCompanies[0].id,
        title: 'Test Review 1',
        review: 'Good company',
        workLifeBalance: 4,
        compensation: 4,
        careerGrowth: 4,
        culture: 4,
        overallRating: 4,
        pros: 'Good benefits',
        cons: 'Long hours',
        employmentStatus: 'current',
        jobTitle: 'Developer',
        location: 'Remote',
        employmentDuration: '1 year',
        status: 'pending'
      }),
      Review.create({
        userId: regularUser.id,
        companyId: testCompanies[1].id,
        title: 'Test Review 2',
        review: 'Great workplace',
        workLifeBalance: 5,
        compensation: 5,
        careerGrowth: 5,
        culture: 5,
        overallRating: 5,
        pros: 'Amazing culture',
        cons: 'High pressure',
        employmentStatus: 'former',
        jobTitle: 'Manager',
        location: 'Office',
        employmentDuration: '2 years',
        status: 'pending'
      })
    ]);

    emailMock = mockEmailService();
  });

  after(async () => {
    // Cleanup
    await AdminActivity.destroy({ where: {} });
    await Review.destroy({ where: {} });
    await Job.destroy({ where: {} });
    await Company.destroy({ where: {} });
    await User.destroy({ where: {} });
    restoreEmailService();
  });

  describe('Bulk Company Operations', () => {
    it('should bulk verify companies', async () => {
      const res = await request(app)
        .post('/api/admin/bulk/companies')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          companyIds: testCompanies.map(c => c.id),
          action: 'verify',
          notes: 'Bulk verification test'
        });

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');

      // Verify companies were updated
      const companies = await Company.findAll({
        where: { id: testCompanies.map(c => c.id) }
      });
      
      companies.forEach(company => {
        expect(company.isVerified).to.be.true;
        expect(company.verificationNotes).to.equal('Bulk verification test');
      });

      // Verify activity was logged
      const activity = await AdminActivity.findOne({
        where: {
          adminId: adminUser.id,
          actionType: 'BULK_ACTION',
          entityType: 'COMPANY'
        }
      });
      expect(activity).to.exist;
    });

    it('should not allow bulk operations without admin rights', async () => {
      const userToken = generateToken(regularUser);
      const res = await request(app)
        .post('/api/admin/bulk/companies')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          companyIds: testCompanies.map(c => c.id),
          action: 'verify',
          notes: 'Should fail'
        });

      expect(res.status).to.equal(403);
    });
  });

  describe('Bulk Job Operations', () => {
    it('should bulk approve jobs', async () => {
      const res = await request(app)
        .post('/api/admin/bulk/jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          jobIds: testJobs.map(j => j.id),
          action: 'approve',
          notes: 'Bulk job approval'
        });

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');

      // Verify jobs were updated
      const jobs = await Job.findAll({
        where: { id: testJobs.map(j => j.id) }
      });
      
      jobs.forEach(job => {
        expect(job.status).to.equal('approve');
        expect(job.adminNotes).to.equal('Bulk job approval');
      });

      // Check notifications were sent
      expect(emailMock.sent.length).to.be.at.least(testJobs.length);
    });
  });

  describe('Bulk Review Operations', () => {
    it('should bulk moderate reviews', async () => {
      const res = await request(app)
        .post('/api/admin/bulk/reviews')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          reviewIds: testReviews.map(r => r.id),
          action: 'approve',
          notes: 'Bulk review approval'
        });

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');

      // Verify reviews were updated
      const reviews = await Review.findAll({
        where: { id: testReviews.map(r => r.id) }
      });
      
      reviews.forEach(review => {
        expect(review.status).to.equal('approve');
        expect(review.adminNotes).to.equal('Bulk review approval');
      });
    });
  });

  describe('Export Operations', () => {
    it('should export company data in CSV format', async () => {
      const res = await request(app)
        .post('/api/admin/export')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          type: 'companies',
          format: 'csv'
        });

      expect(res.status).to.equal(200);
      expect(res.header['content-type']).to.equal('text/csv');
      expect(res.header['content-disposition']).to.include('attachment');
    });

    it('should export job data in JSON format', async () => {
      const res = await request(app)
        .post('/api/admin/export')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          type: 'jobs',
          format: 'json'
        });

      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.data).to.be.an('array');
    });

    it('should export filtered data', async () => {
      const res = await request(app)
        .post('/api/admin/export')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          type: 'reviews',
          format: 'json',
          filters: {
            status: 'approved'
          }
        });

      expect(res.status).to.equal(200);
      expect(res.body.data).to.be.an('array');
    });
  });

  describe('Activity Logs', () => {
    it('should retrieve admin activity logs', async () => {
      const res = await request(app)
        .get('/api/admin/activity-logs')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.activities).to.be.an('array');
      expect(res.body.data.pagination).to.exist;
    });

    it('should filter activity logs by type', async () => {
      const res = await request(app)
        .get('/api/admin/activity-logs')
        .query({ type: 'BULK_ACTION' })
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.activities).to.be.an('array');
      res.body.data.activities.forEach(activity => {
        expect(activity.actionType).to.equal('BULK_ACTION');
      });
    });

    it('should filter activity logs by date range', async () => {
      const startDate = new Date();
      const endDate = new Date();
      startDate.setDate(startDate.getDate() - 1);
      endDate.setDate(endDate.getDate() + 1);

      const res = await request(app)
        .get('/api/admin/activity-logs')
        .query({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        })
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.activities).to.be.an('array');
    });
  });
});