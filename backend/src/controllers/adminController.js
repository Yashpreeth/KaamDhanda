import { Company, Job, Review, User } from '../models/index.js';
import { Op } from 'sequelize';
import { ApiError } from '../utils/ApiError.js';
import notificationService from '../services/notificationService.js';

// Helper function to calculate and update company review stats
const updateCompanyStats = async (companyId, transaction) => {
  console.log('Recalculating stats for company:', companyId);
  
  // Get all approved reviews
  const approvedReviews = await Review.findAll({
    where: {
      companyId,
      status: 'approved'
    },
    attributes: ['id', 'overallRating'],
    raw: true,
    transaction
  });

  // Calculate stats
  const reviewCount = approvedReviews.length;
  const rating = reviewCount > 0
    ? approvedReviews.reduce((sum, r) => sum + Number(r.overallRating), 0) / reviewCount
    : 0;

  console.log('New company stats:', {
    reviewCount,
    rating,
    approvedReviews: approvedReviews.map(r => r.overallRating)
  });

  // Update company
  await Company.update({
    rating,
    reviewCount
  }, {
    where: { id: companyId },
    transaction
  });

  return { rating, reviewCount };
};

const handleError = (error, res) => {
  console.error('Error:', error);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    error: error.message
  });
};

export const adminController = {
  // Dashboard Overview Statistics
  async getDashboardStats(req, res) {
    try {
      console.log('Admin dashboard request received', { userId: req.user.id, role: req.user.role });
      
      let stats;
      try {
        stats = await Promise.all([
          User.count(),
          Company.count(),
          Job.count(),
          Review.count(),
          Review.count({ where: { status: 'pending' } }),
          Company.count({ where: { verificationStatus: 'pending' } })
        ]);
        console.log('Basic stats collected:', stats);
      } catch (error) {
        console.error('Error collecting basic stats:', error);
        throw error;
      }

      const [
        totalUsers,
        totalCompanies,
        totalJobs,
        totalReviews,
        pendingReviews,
        pendingCompanies
      ] = stats;

      let recentActivity;
      try {
        recentActivity = await Promise.all([
          Job.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            include: [{
              model: Company,
              as: 'companyProfile',
              attributes: ['name'],
              required: false
            }]
          }),
          Review.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            include: [{
              model: Company,
              as: 'reviewedCompany',
              attributes: ['name'],
              required: false
            }]
          })
        ]);
        console.log('Recent activity collected:', 
          JSON.stringify(recentActivity, null, 2)
        );
      } catch (error) {
        console.error('Error collecting recent activity:', error);
        throw error;
      }

      console.log('Dashboard stats collected successfully');

      res.json({
        status: 'success',
        data: {
          stats: {
            totalUsers,
            totalCompanies,
            totalJobs,
            totalReviews,
            pendingReviews,
            pendingCompanies
          },
          recentActivity: {
            jobs: recentActivity[0],
            reviews: recentActivity[1]
          }
        }
      });
    } catch (error) {
      console.error('Error in getDashboardStats:', error);
      handleError(error, res);
    }
  },

  // Company Management
  async getCompanies(req, res) {
    const { page = 1, limit = 10, search = '', filter = 'all' } = req.query;
    const offset = (page - 1) * limit;

    let where = {};
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }
    if (filter === 'unverified') {
      where.verificationStatus = 'pending';
    }

    const companies = await Company.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      status: 'success',
      data: {
        companies: companies.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(companies.count / limit),
          total: companies.count
        }
      }
    });
  },

  async updateCompanyStatus(req, res) {
    const { companyId } = req.params;
    const { isVerified, verificationNotes } = req.body;

    const company = await Company.findByPk(companyId);
    if (!company) {
      throw new ApiError(404, 'Company not found');
    }

    await company.update({
      verificationStatus: isVerified ? 'verified' : 'pending',
      metaData: {
        ...company.metaData,
        verificationNotes,
        verifiedAt: isVerified ? new Date() : null,
        verifiedBy: isVerified ? req.user.id : null
      }
    });

    // Send notification
    await notificationService.sendCompanyVerificationNotification(
      companyId,
      isVerified,
      verificationNotes
    );

    res.json({
      status: 'success',
      data: company
    });
  },

  // Job Management
  async getJobs(req, res) {
    const { page = 1, limit = 10, search = '', status = 'all' } = req.query;
    const offset = (page - 1) * limit;

    let where = {};
    if (search) {
      where.title = { [Op.iLike]: `%${search}%` };
    }
    if (status !== 'all') {
      where.status = status;
    }

    const jobs = await Job.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [{ model: Company, as: 'companyProfile', attributes: ['name', 'verificationStatus'] }]
    });

    res.json({
      status: 'success',
      data: {
        jobs: jobs.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(jobs.count / limit),
          total: jobs.count
        }
      }
    });
  },

  async updateJobStatus(req, res) {
    const { jobId } = req.params;
    const { status, adminNotes } = req.body;

    const job = await Job.findByPk(jobId);
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    await job.update({
      status,
      adminNotes,
      reviewedAt: new Date(),
      reviewedBy: req.user.id
    });

    // Send notification
    await notificationService.sendJobStatusNotification(
      jobId,
      status,
      adminNotes
    );

    res.json({
      status: 'success',
      data: job
    });
  },

  // Review Management
  async getReviews(req, res) {
    try {
      const { page = 1, limit = 10, status = 'all' } = req.query;
      const offset = (page - 1) * limit;

      let where = {};
      if (status !== 'all') {
        where.status = status;
      }

      const reviews = await Review.findAndCountAll({
        where,
        limit,
        offset,
        order: [['createdAt', 'DESC']],
        include: [
          { model: Company, as: 'reviewedCompany', attributes: ['name'] },
          { model: User, as: 'reviewer', attributes: ['firstName', 'lastName', 'email'] }
        ]
      });

      res.json({
        status: 'success',
        data: {
          reviews: reviews.rows,
          pagination: {
            currentPage: parseInt(page),
            totalPages: Math.ceil(reviews.count / limit),
            total: reviews.count
          }
        }
      });
    } catch (error) {
      handleError(error, res);
    }
  },

  async updateReviewStatus(req, res) {
    const transaction = await Review.sequelize.transaction();

    try {
      const { reviewId } = req.params;
      const { status, adminNotes } = req.body;
      
      console.log('Review status update request received:', { 
        reviewId, 
        status, 
        adminNotesLength: adminNotes?.length,
        adminId: req.user.id,
        timestamp: new Date().toISOString()
      });

      // Check for rate limiting or suspicious activity
      const recentUpdates = await Review.count({
        where: {
          moderatedBy: req.user.id,
          updatedAt: {
            [Op.gte]: new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
          }
        },
        transaction
      });

      if (recentUpdates > 50) { // Limit: 50 updates per 5 minutes
        throw new ApiError(429, 'Too many review updates. Please wait a few minutes.');
      }

      const review = await Review.findByPk(reviewId, {
        include: [{
          model: Company,
          as: 'reviewedCompany',
          attributes: ['name', 'verificationStatus']
        }],
        transaction
      });

      if (!review) {
        throw new ApiError(404, 'Review not found');
      }

      // Prevent modifying already moderated reviews unless reverting to pending
      if (review.moderatedAt && review.status !== 'pending' && status !== 'pending') {
        throw new ApiError(400, 'Cannot modify an already moderated review');
      }

      // Additional validation for approving reviews
      if (status === 'approved') {
        if (review.reviewedCompany.verificationStatus !== 'verified') {
          throw new ApiError(400, 'Cannot approve review for unverified company');
        }

        // Check for suspicious patterns
        const suspiciousPatterns = [
          review.title === review.review,
          review.review.length < 20,
          /\b(viagra|cialis|crypto|ico|token)\b/i.test(review.review),
          /\b(www\.|http|\.com)\b/i.test(review.review)
        ];

        if (suspiciousPatterns.some(Boolean)) {
          console.warn('Suspicious review content detected:', {
            reviewId,
            patterns: suspiciousPatterns
          });
        }
      }

      console.log('Current review state:', {
        id: review.id,
        companyId: review.companyId,
        companyName: review.reviewedCompany.name,
        previousStatus: review.status,
        newStatus: status,
        requestPath: req.path
      });

      const updateData = {
        status,
        adminNotes,
        moderatedAt: new Date(),
        moderatedBy: req.user.id,
        metaData: {
          ...review.metaData,
          moderationHistory: [
            ...(review.metaData?.moderationHistory || []),
            {
              from: review.status,
              to: status,
              timestamp: new Date(),
              moderator: req.user.id,
              notes: adminNotes
            }
          ]
        }
      };

      // Update the review with history tracking
      await review.update(updateData, { transaction });

      try {
        // Send notification asynchronously
        await Promise.all([
          notificationService.sendReviewStatusNotification(
            reviewId,
            status,
            adminNotes
          ),
          // Send email to user if review is rejected
          status === 'rejected' && notificationService.sendReviewRejectionEmail(
            review.userId,
            {
              reviewTitle: review.title,
              companyName: review.reviewedCompany.name,
              adminNotes,
              appealInstructions: 'You can appeal this decision within 30 days.'
            }
          )
        ]);
      } catch (notificationError) {
        // Log notification error but don't fail the transaction
        console.error('Notification error:', notificationError);
      }

      // Always update company stats for any status change
      const newStats = await updateCompanyStats(review.companyId, transaction);
      
      // If this is a rejection of a previously approved review, check company rating threshold
      if (status === 'rejected' && review.previous('status') === 'approved' && 
          newStats.rating < 2.0 && newStats.reviewCount >= 5) {
        // Flag company for review
        await review.reviewedCompany.update({
          metaData: {
            ...review.reviewedCompany.metaData,
            flaggedForReview: true,
            flaggedAt: new Date(),
            flagReason: 'Low rating after review rejection'
          }
        }, { transaction });
      }

      await transaction.commit();
      console.log('Review status update completed:', {
        reviewId: review.id,
        companyId: review.companyId,
        previousStatus: review.previous('status'),
        finalStatus: status,
        newCompanyStats: newStats,
        moderatedBy: req.user.id,
        notificationsSent: true,
        timestamp: new Date().toISOString()
      });

      res.json({
        status: 'success',
        data: review
      });
    } catch (error) {
      console.error('Error in updateReviewStatus:', error);
      await transaction.rollback();
      handleError(error, res);
    }
  }
};