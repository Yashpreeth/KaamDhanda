import { Op } from 'sequelize';
import { User, Company, Job, Review, Appeal } from '../models/index.js';
import cacheService from './CacheService.js';

class AnalyticsService {
  // User analytics
  static async getUserStats(timeframe = 30) {
    const cacheKey = `analytics:users:${timeframe}`;
    
    return cacheService.getOrSet(cacheKey, async () => {
      const date = new Date();
      date.setDate(date.getDate() - timeframe);

      const [total, new_users, active_users] = await Promise.all([
        User.count(),
        User.count({
          where: {
            createdAt: {
              [Op.gte]: date
            }
          }
        }),
        User.count({
          where: {
            lastLoginAt: {
              [Op.gte]: date
            }
          }
        })
      ]);

      return {
        total_users: total,
        new_users,
        active_users,
        user_growth_rate: ((new_users / total) * 100).toFixed(2)
      };
    }, 3600); // Cache for 1 hour
  }

  // Company analytics
  static async getCompanyStats(timeframe = 30) {
    const cacheKey = `analytics:companies:${timeframe}`;
    
    return cacheService.getOrSet(cacheKey, async () => {
      const date = new Date();
      date.setDate(date.getDate() - timeframe);

      const [total, new_companies, verified_companies] = await Promise.all([
        Company.count(),
        Company.count({
          where: {
            createdAt: {
              [Op.gte]: date
            }
          }
        }),
        Company.count({
          where: {
            isVerified: true
          }
        })
      ]);

      return {
        total_companies: total,
        new_companies,
        verified_companies,
        verification_rate: ((verified_companies / total) * 100).toFixed(2)
      };
    }, 3600);
  }

  // Job analytics
  static async getJobStats(timeframe = 30) {
    const cacheKey = `analytics:jobs:${timeframe}`;
    
    return cacheService.getOrSet(cacheKey, async () => {
      const date = new Date();
      date.setDate(date.getDate() - timeframe);

      const [total, new_jobs, active_jobs] = await Promise.all([
        Job.count(),
        Job.count({
          where: {
            createdAt: {
              [Op.gte]: date
            }
          }
        }),
        Job.count({
          where: {
            status: 'active',
            expiresAt: {
              [Op.gte]: new Date()
            }
          }
        })
      ]);

      return {
        total_jobs: total,
        new_jobs,
        active_jobs,
        job_growth_rate: ((new_jobs / total) * 100).toFixed(2)
      };
    }, 3600);
  }

  // Review analytics
  static async getReviewStats(timeframe = 30) {
    const cacheKey = `analytics:reviews:${timeframe}`;
    
    return cacheService.getOrSet(cacheKey, async () => {
      const date = new Date();
      date.setDate(date.getDate() - timeframe);

      const [total, new_reviews, avg_rating] = await Promise.all([
        Review.count(),
        Review.count({
          where: {
            createdAt: {
              [Op.gte]: date
            }
          }
        }),
        Review.findOne({
          attributes: [
            [sequelize.fn('AVG', sequelize.col('overallRating')), 'avgRating']
          ],
          where: {
            status: 'approved'
          }
        })
      ]);

      return {
        total_reviews: total,
        new_reviews,
        average_rating: parseFloat(avg_rating.get('avgRating')).toFixed(2),
        review_growth_rate: ((new_reviews / total) * 100).toFixed(2)
      };
    }, 3600);
  }

  // Appeal analytics
  static async getAppealStats(timeframe = 30) {
    const cacheKey = `analytics:appeals:${timeframe}`;
    
    return cacheService.getOrSet(cacheKey, async () => {
      const date = new Date();
      date.setDate(date.getDate() - timeframe);

      const [total, new_appeals, pending, approved, rejected] = await Promise.all([
        Appeal.count(),
        Appeal.count({
          where: {
            createdAt: {
              [Op.gte]: date
            }
          }
        }),
        Appeal.count({
          where: { status: 'pending' }
        }),
        Appeal.count({
          where: { status: 'approved' }
        }),
        Appeal.count({
          where: { status: 'rejected' }
        })
      ]);

      return {
        total_appeals: total,
        new_appeals,
        pending_appeals: pending,
        approved_appeals: approved,
        rejected_appeals: rejected,
        approval_rate: ((approved / total) * 100).toFixed(2)
      };
    }, 3600);
  }

  // Dashboard analytics
  static async getDashboardStats(timeframe = 30) {
    const [users, companies, jobs, reviews, appeals] = await Promise.all([
      this.getUserStats(timeframe),
      this.getCompanyStats(timeframe),
      this.getJobStats(timeframe),
      this.getReviewStats(timeframe),
      this.getAppealStats(timeframe)
    ]);

    return {
      users,
      companies,
      jobs,
      reviews,
      appeals,
      timestamp: new Date()
    };
  }
}

export default AnalyticsService;