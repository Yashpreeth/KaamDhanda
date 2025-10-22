import Review from '../models/Review.js';
import Company from '../models/Company.js';
import { ValidationError, fn as seqFn, col as seqCol } from 'sequelize';
import { ApiError } from '../utils/ApiError.js';
import sequelize from '../config/database.js';

export const reviewController = {
  // Create a new review
  async createReview(req, res) {
    const { companyId } = req.params;
    const {
      title, review, workLifeBalance, compensation,
      careerGrowth, culture, pros, cons, employmentStatus,
      jobTitle, location, employmentDuration
    } = req.body;

    try {
      // Calculate overall rating
      const overallRating = Math.round(
        (workLifeBalance + compensation + careerGrowth + culture) / 4
      );

      const newReview = await Review.create({
        userId: req.user.id,
        companyId,
        title,
        review,
        workLifeBalance,
        compensation,
        careerGrowth,
        culture,
        overallRating,
        pros,
        cons,
        employmentStatus,
        jobTitle,
        location,
        employmentDuration
      });

      // Update company's average ratings
      await updateCompanyRatings(companyId);

      res.status(201).json({
        status: 'success',
        data: newReview.toPublicJSON()
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        throw new ApiError(400, 'Invalid review data');
      }
      throw error;
    }
  },

  // Get reviews for a company
  async getCompanyReviews(req, res) {
    const { companyId } = req.params;
    const { page = 1, limit = 10, sort = 'newest' } = req.query;

    const offset = (page - 1) * limit;
    let order = [['createdAt', 'DESC']];

    if (sort === 'helpful') {
      order = [['helpfulCount', 'DESC']];
    } else if (sort === 'rating') {
      order = [['overallRating', 'DESC']];
    }

    const reviews = await Review.findAndCountAll({
      where: {
        companyId,
        status: 'approved'
      },
      order,
      limit,
      offset
    });

    const totalPages = Math.ceil(reviews.count / limit);

    res.json({
      status: 'success',
      data: {
        reviews: reviews.rows.map(review => review.toPublicJSON()),
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalReviews: reviews.count
        }
      }
    });
  },

  // Mark a review as helpful
  async markReviewHelpful(req, res) {
    const { reviewId } = req.params;
    const review = await Review.findByPk(reviewId);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    await review.increment('helpfulCount');

    res.json({
      status: 'success',
      data: {
        helpfulCount: review.helpfulCount + 1
      }
    });
  },

  // Get review statistics for a company
  async getCompanyReviewStats(req, res) {
    const { companyId } = req.params;

    const stats = await Review.findAll({
      where: {
        companyId,
        status: 'approved'
      },
      attributes: [
        [seqFn('AVG', seqCol('workLifeBalance')), 'avgWorkLifeBalance'],
        [seqFn('AVG', seqCol('compensation')), 'avgCompensation'],
        [seqFn('AVG', seqCol('careerGrowth')), 'avgCareerGrowth'],
        [seqFn('AVG', seqCol('culture')), 'avgCulture'],
        [seqFn('AVG', seqCol('overallRating')), 'avgOverallRating'],
        [seqFn('COUNT', seqCol('id')), 'totalReviews']
      ]
    });

    res.json({
      status: 'success',
      data: stats[0]
    });
  }
};

// Helper function to update company ratings
async function updateCompanyRatings(companyId) {
  const stats = await Review.findAll({
    where: {
      companyId,
      status: 'approved'
    },
    attributes: [
      [seqFn('AVG', seqCol('overallRating')), 'avgRating'],
      [seqFn('COUNT', seqCol('id')), 'totalReviews']
    ]
  });

  await Company.update({
    averageRating: stats[0].avgRating || 0,
    totalReviews: stats[0].totalReviews || 0
  }, {
    where: { id: companyId }
  });
}

export default reviewController;