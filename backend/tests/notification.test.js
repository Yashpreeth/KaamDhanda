import request from 'supertest';
import app from '../src/app.js';
import { User, Company, Review, Notification } from '../src/models/index.js';
import { generateToken } from '../src/utils/auth.js';
import NotificationService from '../src/services/NotificationService.js';

describe('Notification System', () => {
  let user, company, review, adminUser;
  let userToken, adminToken;

  beforeEach(async () => {
    // Create test user
    user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'user',
      emailNotifications: true
    });

    // Create admin user
    adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin'
    });

    // Create test company
    company = await Company.create({
      name: 'Test Company',
      industry: 'Technology',
      description: 'A test company'
    });

    // Create test review
    review = await Review.create({
      userId: user.id,
      companyId: company.id,
      title: 'Test Review',
      content: 'Test content',
      rating: 4,
      status: 'pending'
    });

    userToken = generateToken(user);
    adminToken = generateToken(adminUser);
  });

  describe('In-App Notifications', () => {
    it('should create a notification when a review is approved', async () => {
      await NotificationService.notifyReviewApproved(review);

      const notifications = await Notification.findAll({
        where: { userId: user.id, type: 'REVIEW_APPROVED' }
      });

      expect(notifications).toHaveLength(1);
      expect(notifications[0].title).toBe('Review Approved');
      expect(notifications[0].isRead).toBe(false);
    });

    it('should create a notification when a review is rejected', async () => {
      const reason = 'Inappropriate content';
      await NotificationService.notifyReviewRejected(review, reason);

      const notifications = await Notification.findAll({
        where: { userId: user.id, type: 'REVIEW_REJECTED' }
      });

      expect(notifications).toHaveLength(1);
      expect(notifications[0].data).toHaveProperty('reason', reason);
    });

    it('should get user notifications with pagination', async () => {
      // Create multiple notifications
      await Promise.all([
        NotificationService.notifyReviewApproved(review),
        NotificationService.notifyReviewRejected(review, 'Test reason')
      ]);

      const response = await request(app)
        .get('/api/notifications')
        .query({ page: 1, limit: 10 })
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.notifications).toHaveLength(2);
      expect(response.body).toHaveProperty('currentPage', 1);
      expect(response.body).toHaveProperty('totalPages');
    });

    it('should mark a notification as read', async () => {
      const notification = await NotificationService.notifyReviewApproved(review);

      const response = await request(app)
        .put(`/api/notifications/${notification.id}/read`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      
      const updatedNotification = await Notification.findByPk(notification.id);
      expect(updatedNotification.isRead).toBe(true);
    });

    it('should mark all notifications as read', async () => {
      // Create multiple notifications
      await Promise.all([
        NotificationService.notifyReviewApproved(review),
        NotificationService.notifyReviewRejected(review, 'Test reason')
      ]);

      const response = await request(app)
        .put('/api/notifications/read-all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);

      const unreadCount = await Notification.count({
        where: { userId: user.id, isRead: false }
      });
      expect(unreadCount).toBe(0);
    });

    it('should get unread notification count', async () => {
      await Promise.all([
        NotificationService.notifyReviewApproved(review),
        NotificationService.notifyReviewRejected(review, 'Test reason')
      ]);

      const response = await request(app)
        .get('/api/notifications/unread-count')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('unreadCount', 2);
    });
  });

  describe('Email Notifications', () => {
    beforeEach(() => {
      // Reset email notification spy/mock if you're using one
      jest.clearAllMocks();
    });

    it('should send email for review approval if user has email notifications enabled', async () => {
      await NotificationService.notifyReviewApproved(review);
      // Here you would check if the email service was called correctly
      // This depends on how you've mocked your email service
    });

    it('should not send email if user has email notifications disabled', async () => {
      await user.update({ emailNotifications: false });
      await NotificationService.notifyReviewApproved(review);
      // Here you would verify that the email service was not called
    });
  });

  describe('Notification Preferences', () => {
    it('should update user notification preferences', async () => {
      const response = await request(app)
        .put('/api/users/notification-preferences')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          emailNotifications: false,
          pushNotifications: true
        });

      expect(response.status).toBe(200);
      
      const updatedUser = await User.findByPk(user.id);
      expect(updatedUser.emailNotifications).toBe(false);
      expect(updatedUser.pushNotifications).toBe(true);
    });
  });
});