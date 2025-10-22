import { Appeal, Review, User } from '../models/index.js';
import { ValidationError } from '../utils/errors.js';

export const createAppeal = async (req, res) => {
  try {
    const { reviewId, reason, details } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!reviewId || !reason || !details) {
      throw new ValidationError('Missing required fields');
    }

    // Check if review exists
    const review = await Review.findByPk(reviewId);
    if (!review) {
      throw new ValidationError('Review not found');
    }

    // Check if an appeal already exists for this review
    const existingAppeal = await Appeal.findOne({ where: { reviewId } });
    if (existingAppeal) {
      throw new ValidationError('An appeal already exists for this review');
    }

    // Create appeal
    const appeal = await Appeal.create({
      reviewId,
      reason,
      details,
      status: 'pending',
      userId
    });

    res.status(201).json({
      success: true,
      appeal
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      res.status(400).json({ success: false, message: error.message });
    } else {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
};

export const updateAppealStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminResponse } = req.body;
    const userId = req.user.id;

    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can update appeal status'
      });
    }

    // Find appeal
    const appeal = await Appeal.findByPk(id);
    if (!appeal) {
      throw new ValidationError('Appeal not found');
    }

    // Update appeal
    await appeal.update({
      status,
      adminResponse,
      adminId: userId,
      resolvedAt: new Date()
    });

    // If appeal is approved, update review status
    if (status === 'approved') {
      const review = await Review.findByPk(appeal.reviewId);
      if (review) {
        await review.update({ status: 'removed' });
      }
    }

    res.json({
      success: true,
      appeal
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      res.status(400).json({ success: false, message: error.message });
    } else {
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
};

export const getAppeals = async (req, res) => {
  try {
    const { reviewId, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    // Filter by review if provided
    if (reviewId) {
      where.reviewId = reviewId;
    }

    // Filter by status if provided
    if (status) {
      where.status = status;
    }

    // If not admin, only show appeals for reviews owned by the user
    if (req.user.role !== 'admin') {
      const userReviews = await Review.findAll({
        where: { userId: req.user.id },
        attributes: ['id']
      });
      where.reviewId = userReviews.map(review => review.id);
    }

    const { count, rows: appeals } = await Appeal.findAndCountAll({
      where,
      include: [
        {
          model: Review,
          include: [
            {
              model: User,
              attributes: ['id', 'name']
            }
          ]
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      appeals,
      currentPage: parseInt(page),
      totalPages,
      totalAppeals: count
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};