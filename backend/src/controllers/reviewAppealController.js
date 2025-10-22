import { Review, ReviewAppeal, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { notificationService } from '../services/notificationService.js';
import { Op } from 'sequelize';

export const reviewAppealController = {
  async submitAppeal(req, res) {
    const transaction = await Review.sequelize.transaction();
    
    try {
      const { reviewId } = req.params;
      const { reason, additionalInfo } = req.body;
      const userId = req.user.id;

      // Find the review
      const review = await Review.findByPk(reviewId, { transaction });
      if (!review) {
        throw new ApiError(404, 'Review not found');
      }

      // Validate review ownership
      if (review.userId !== userId) {
        throw new ApiError(403, 'You can only appeal your own reviews');
      }

      // Check if review is rejected
      if (review.status !== 'rejected') {
        throw new ApiError(400, 'Only rejected reviews can be appealed');
      }

      // Check appeal timeframe (30 days)
      const appealDeadline = new Date(review.moderatedAt);
      appealDeadline.setDate(appealDeadline.getDate() + 30);
      
      if (new Date() > appealDeadline) {
        throw new ApiError(400, 'Appeal period has expired (30 days from rejection)');
      }

      // Check for existing appeals
      const existingAppeal = await ReviewAppeal.findOne({
        where: { 
          reviewId,
          status: {
            [Op.in]: ['pending', 'approved']
          }
        },
        transaction
      });

      if (existingAppeal) {
        throw new ApiError(400, 'An appeal is already in progress for this review');
      }

      // Create appeal
      const appeal = await ReviewAppeal.create({
        reviewId,
        userId,
        reason,
        additionalInfo,
        status: 'pending',
        submittedAt: new Date(),
        metaData: {
          originalReviewStatus: review.status,
          moderationHistory: review.metaData?.moderationHistory || [],
          originalAdminNotes: review.adminNotes
        }
      }, { transaction });

      // Update review status to under_appeal
      await review.update({
        metaData: {
          ...review.metaData,
          appealId: appeal.id,
          appealSubmittedAt: new Date()
        }
      }, { transaction });

      // Notify admins
      await notificationService.sendAppealNotification(appeal.id, 'new');

      await transaction.commit();

      res.json({
        status: 'success',
        message: 'Appeal submitted successfully',
        data: appeal
      });

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async getAppeals(req, res) {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let where = {};
    if (status) {
      where.status = status;
    }

    const appeals = await ReviewAppeal.findAndCountAll({
      where,
      include: [
        {
          model: Review,
          as: 'review',
          attributes: ['title', 'status', 'adminNotes']
        },
        {
          model: User,
          as: 'user',
          attributes: ['firstName', 'lastName', 'email']
        }
      ],
      limit,
      offset,
      order: [['submittedAt', 'DESC']]
    });

    res.json({
      status: 'success',
      data: {
        appeals: appeals.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(appeals.count / limit),
          total: appeals.count
        }
      }
    });
  },

  async processAppeal(req, res) {
    const transaction = await Review.sequelize.transaction();

    try {
      const { appealId } = req.params;
      const { status, adminNotes } = req.body;
      const adminId = req.user.id;

      const appeal = await ReviewAppeal.findByPk(appealId, {
        include: [{
          model: Review,
          as: 'review'
        }],
        transaction
      });

      if (!appeal) {
        throw new ApiError(404, 'Appeal not found');
      }

      if (appeal.status !== 'pending') {
        throw new ApiError(400, 'Can only process pending appeals');
      }

      // Update appeal
      await appeal.update({
        status,
        processedBy: adminId,
        processedAt: new Date(),
        adminNotes,
        metaData: {
          ...appeal.metaData,
          processingHistory: [
            ...(appeal.metaData?.processingHistory || []),
            {
              status,
              adminId,
              timestamp: new Date(),
              notes: adminNotes
            }
          ]
        }
      }, { transaction });

      // If appeal is approved, update review status
      if (status === 'approved') {
        await appeal.review.update({
          status: 'pending', // Reset to pending for re-review
          adminNotes: `Appeal approved: ${adminNotes}`,
          metaData: {
            ...appeal.review.metaData,
            appealApprovedAt: new Date(),
            appealApprovedBy: adminId
          }
        }, { transaction });
      }

      // Send notification
      await notificationService.sendAppealNotification(
        appealId,
        status,
        adminNotes
      );

      await transaction.commit();

      res.json({
        status: 'success',
        message: 'Appeal processed successfully',
        data: appeal
      });

    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};