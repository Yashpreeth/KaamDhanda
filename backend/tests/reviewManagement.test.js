import request from 'supertest';
import app from '../src/app.js';
import { Review, Company, User, ReviewAppeal } from '../src/models/index.js';
import { generateToken } from '../src/utils/tokenUtils.js';
import { sequelize } from '../src/config/database.js';

describe('Review Management System', () => {
    let adminUser, normalUser, company, review, adminToken;

    beforeAll(async () => {
        await sequelize.sync({ force: true }); // Clean database

        // Create test admin user
        adminUser = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'admin@test.com',
            password: 'password123',
            role: 'admin'
        });

        // Create normal user
        normalUser = await User.create({
            firstName: 'Normal',
            lastName: 'User',
            email: 'user@test.com',
            password: 'password123'
        });

        // Create test company
        company = await Company.create({
            name: 'Test Company',
            description: 'A test company',
            verificationStatus: 'verified'
        });

        // Create test review
        review = await Review.create({
            title: 'Test Review',
            review: 'This is a test review with sufficient length for testing.',
            overallRating: 4,
            workLifeBalance: 4,
            compensation: 4,
            careerGrowth: 4,
            culture: 4,
            pros: 'Good test pros',
            cons: 'Test cons',
            userId: normalUser.id,
            companyId: company.id,
            status: 'pending'
        });

        // Generate admin token
        adminToken = generateToken(adminUser);
    });

    afterAll(async () => {
        await sequelize.close();
    });

    describe('Review Status Update', () => {
        it('should successfully approve a valid review', async () => {
            const response = await request(app)
                .patch(`/api/admin/reviews/${review.id}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    status: 'approved',
                    adminNotes: 'Approved after careful review'
                });

            expect(response.status).toBe(200);
            expect(response.body.status).toBe('success');
            expect(response.body.data.status).toBe('approved');

            // Verify company stats were updated
            const updatedCompany = await Company.findByPk(company.id);
            expect(updatedCompany.reviewCount).toBe(1);
            expect(updatedCompany.rating).toBe(4);
        });

        it('should reject review with suspicious content', async () => {
            const suspiciousReview = await Review.create({
                title: 'Suspicious',
                review: 'Visit www.spam.com for great deals!',
                overallRating: 5,
                workLifeBalance: 5,
                compensation: 5,
                careerGrowth: 5,
                culture: 5,
                userId: normalUser.id,
                companyId: company.id,
                status: 'pending'
            });

            const response = await request(app)
                .patch(`/api/admin/reviews/${suspiciousReview.id}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    status: 'approved',
                    adminNotes: 'Attempting to approve suspicious review'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('suspicious');
        });

        it('should prevent rapid review updates', async () => {
            // Create multiple reviews
            const reviews = await Promise.all(
                Array(51).fill(0).map(() => Review.create({
                    title: 'Test Review',
                    review: 'Test content',
                    overallRating: 4,
                    userId: normalUser.id,
                    companyId: company.id,
                    status: 'pending'
                }))
            );

            // Try to update all reviews quickly
            const responses = await Promise.all(
                reviews.map(review => 
                    request(app)
                        .patch(`/api/admin/reviews/${review.id}/status`)
                        .set('Authorization', `Bearer ${adminToken}`)
                        .send({
                            status: 'approved',
                            adminNotes: 'Mass approval'
                        })
                )
            );

            // Check if rate limiting worked
            const tooManyRequests = responses.some(r => r.status === 429);
            expect(tooManyRequests).toBe(true);
        });

        it('should handle invalid review IDs correctly', async () => {
            const response = await request(app)
                .patch('/api/admin/reviews/invalid-id/status')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    status: 'approved',
                    adminNotes: 'Test notes'
                });

            expect(response.status).toBe(400);
            expect(response.body.message).toContain('Invalid review ID');
        });

        it('should prevent non-admin users from updating reviews', async () => {
            const userToken = generateToken(normalUser);
            const response = await request(app)
                .patch(`/api/admin/reviews/${review.id}/status`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    status: 'approved',
                    adminNotes: 'Test notes'
                });

            expect(response.status).toBe(403);
        });
    });

    describe('Review Stats and Metrics', () => {
        it('should correctly calculate company stats after review updates', async () => {
            // Create multiple reviews
            await Promise.all([
                Review.create({
                    title: 'Review 1',
                    review: 'Good review',
                    overallRating: 5,
                    userId: normalUser.id,
                    companyId: company.id,
                    status: 'approved'
                }),
                Review.create({
                    title: 'Review 2',
                    review: 'Average review',
                    overallRating: 3,
                    userId: normalUser.id,
                    companyId: company.id,
                    status: 'approved'
                })
            ]);

            // Get updated company stats
            const updatedCompany = await Company.findByPk(company.id);
            expect(updatedCompany.rating).toBe(4); // Average of 5 and 3
            expect(updatedCompany.reviewCount).toBe(2);
        });
    });
});