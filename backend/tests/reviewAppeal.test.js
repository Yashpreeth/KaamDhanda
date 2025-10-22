import request from 'supertest';
import app from '../src/app.js';
import { Review, User, ReviewAppeal } from '../src/models/index.js';
import { generateToken } from '../src/utils/tokenUtils.js';
import { sequelize } from '../src/config/database.js';

describe('Review Appeal System', () => {
    let adminUser, normalUser, review, adminToken, userToken;

    beforeAll(async () => {
        await sequelize.sync({ force: true });

        // Create test users
        adminUser = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@test.com',
            password: 'password123',
            role: 'admin'
        });

        normalUser = await User.create({
            firstName: 'Normal',
            lastName: 'User',
            email: 'user@test.com',
            password: 'password123'
        });

        // Create rejected review
        review = await Review.create({
            title: 'Rejected Review',
            review: 'This review was rejected and will be appealed',
            overallRating: 4,
            userId: normalUser.id,
            status: 'rejected',
            moderatedAt: new Date(),
            moderatedBy: adminUser.id
        });

        adminToken = generateToken(adminUser);
        userToken = generateToken(normalUser);
    });

    afterAll(async () => {
        await sequelize.close();
    });

    describe('Appeal Submission', () => {
        it('should allow user to submit appeal for their rejected review', async () => {
            const response = await request(app)
                .post(`/api/reviews/${review.id}/appeal`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    reason: 'I believe my review was unfairly rejected. Here are the specific points that justify my appeal...',
                    additionalInfo: 'Additional context about my experience'
                });

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.data).toHaveProperty('id');
        });

        it('should prevent appeal submission after 30 days', async () => {
            // Create an old rejected review
            const oldReview = await Review.create({
                title: 'Old Rejected Review',
                review: 'This review was rejected more than 30 days ago',
                overallRating: 4,
                userId: normalUser.id,
                status: 'rejected',
                moderatedAt: new Date(Date.now() - 31 * 24 * 60 * 60 * 1000) // 31 days ago
            });

            const response = await request(app)
                .post(`/api/reviews/${oldReview.id}/appeal`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    reason: 'Trying to appeal an old rejection',
                    additionalInfo: 'Additional info'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('Appeal period has expired');
        });

        it('should prevent multiple appeals for the same review', async () => {
            // Try to submit second appeal for the same review
            const response = await request(app)
                .post(`/api/reviews/${review.id}/appeal`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    reason: 'Attempting second appeal',
                    additionalInfo: 'Should not be allowed'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('already in progress');
        });
    });

    describe('Appeal Processing', () => {
        it('should allow admin to approve appeal', async () => {
            const appeal = await ReviewAppeal.findOne({
                where: { reviewId: review.id }
            });

            const response = await request(app)
                .patch(`/api/admin/appeals/${appeal.id}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    status: 'approved',
                    adminNotes: 'Appeal approved after review'
                });

            expect(response.status).toBe(200);
            expect(response.body.data.status).toBe('approved');

            // Check if review status was updated
            const updatedReview = await Review.findByPk(review.id);
            expect(updatedReview.status).toBe('pending');
        });

        it('should maintain proper history when processing appeals', async () => {
            const appeal = await ReviewAppeal.findOne({
                where: { reviewId: review.id }
            });

            expect(appeal.metaData).toHaveProperty('processingHistory');
            expect(appeal.metaData.processingHistory.length).toBeGreaterThan(0);
            expect(appeal.metaData.processingHistory[0]).toHaveProperty('adminId');
            expect(appeal.metaData.processingHistory[0]).toHaveProperty('timestamp');
        });
    });

    describe('Appeal Listing and Filtering', () => {
        it('should allow admins to list and filter appeals', async () => {
            const response = await request(app)
                .get('/api/admin/appeals')
                .set('Authorization', `Bearer ${adminToken}`)
                .query({ status: 'approved' });

            expect(response.status).toBe(200);
            expect(response.body.data.appeals).toBeInstanceOf(Array);
            expect(response.body.data.pagination).toBeDefined();
        });

        it('should prevent non-admins from accessing appeals list', async () => {
            const response = await request(app)
                .get('/api/admin/appeals')
                .set('Authorization', `Bearer ${userToken}`);

            expect(response.status).toBe(403);
        });
    });
});