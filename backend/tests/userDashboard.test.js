import request from 'supertest';
import app from '../src/app.js';
import { expect } from 'chai';
import { User, Job, Company, JobApplication, SavedJob } from '../src/models/index.js';
import { generateToken } from '../src/utils/tokenUtils.js';

describe('User Dashboard Tests', () => {
  let user;
  let company;
  let job;
  let application;
  let savedJob;
  let authToken;

  before(async () => {
    // Create test user
    user = await User.create({
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123'
    });
    authToken = generateToken(user);

    // Create test company
    company = await Company.create({
      name: 'Test Company',
      website: 'https://test.com',
      industry: 'Technology'
    });

    // Create test job
    job = await Job.create({
      title: 'Test Job',
      description: 'Test description',
      companyId: company.id,
      status: 'published'
    });

    // Create test application
    application = await JobApplication.create({
      userId: user.id,
      jobId: job.id,
      status: 'pending'
    });

    // Create test saved job
    savedJob = await SavedJob.create({
      userId: user.id,
      jobId: job.id
    });
  });

  after(async () => {
    // Cleanup
    await SavedJob.destroy({ where: {} });
    await JobApplication.destroy({ where: {} });
    await Job.destroy({ where: {} });
    await Company.destroy({ where: {} });
    await User.destroy({ where: {} });
  });

  describe('GET /api/user/dashboard', () => {
    it('should get dashboard overview', async () => {
      const res = await request(app)
        .get('/api/user/dashboard')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).to.equal(200);
      expect(res.body.data.stats).to.have.property('totalApplications');
      expect(res.body.data.stats).to.have.property('savedJobs');
      expect(res.body.data.recentActivity).to.have.property('applications');
      expect(res.body.data.recentActivity).to.have.property('upcomingInterviews');
    });
  });

  describe('Job Applications', () => {
    it('should get user job applications', async () => {
      const res = await request(app)
        .get('/api/user/applications')
        .set('Authorization', \`Bearer \${authToken}\`);

      expect(res.status).to.equal(200);
      expect(res.body.data.applications).to.be.an('array');
      expect(res.body.data.pagination).to.exist;
    });

    it('should get application status', async () => {
      const res = await request(app)
        .get(\`/api/user/applications/\${application.id}\`)
        .set('Authorization', \`Bearer \${authToken}\`);

      expect(res.status).to.equal(200);
      expect(res.body.data.status).to.equal('pending');
    });

    it('should update application status', async () => {
      const res = await request(app)
        .patch(\`/api/user/applications/\${application.id}\`)
        .set('Authorization', \`Bearer \${authToken}\`)
        .send({ action: 'withdraw' });

      expect(res.status).to.equal(200);
      expect(res.body.data.status).to.equal('withdrawn');
    });
  });

  describe('Saved Jobs', () => {
    it('should get user saved jobs', async () => {
      const res = await request(app)
        .get('/api/user/saved-jobs')
        .set('Authorization', \`Bearer \${authToken}\`);

      expect(res.status).to.equal(200);
      expect(res.body.data.savedJobs).to.be.an('array');
      expect(res.body.data.pagination).to.exist;
    });

    it('should save a job', async () => {
      // Create another job to save
      const newJob = await Job.create({
        title: 'Another Test Job',
        description: 'Test description',
        companyId: company.id,
        status: 'published'
      });

      const res = await request(app)
        .post(\`/api/user/jobs/\${newJob.id}/save\`)
        .set('Authorization', \`Bearer \${authToken}\`)
        .send({ notes: 'Interesting position' });

      expect(res.status).to.equal(201);
      expect(res.body.data).to.have.property('jobId', newJob.id);
    });

    it('should remove saved job', async () => {
      const res = await request(app)
        .delete(\`/api/user/jobs/\${job.id}/save\`)
        .set('Authorization', \`Bearer \${authToken}\`);

      expect(res.status).to.equal(200);
    });
  });
});