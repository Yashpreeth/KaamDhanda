import sequelize from '../config/database.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { Op } from 'sequelize';

const handleError = (error, res) => {
  console.error('Error:', error);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    error: error.message
  });
};

const adminController = {
  async getDashboardStats(req, res) {
    try {
      console.log('Admin dashboard request received', { userId: req.user.id, role: req.user.role });

      const stats = await Promise.all([
        User.count(),
        Company.count(),
        Job.count(),
        Review.count(),
        Review.count({ where: { status: 'pending' } }),
        Company.count({ where: { isVerified: false } })
      ]).catch(error => {
        console.error('Error getting stats:', error);
        throw error;
      });

      const [totalUsers, totalCompanies, totalJobs, totalReviews, pendingReviews, pendingCompanies] = stats;

      const recentActivity = await Promise.all([
        Job.findAll({
          limit: 5,
          order: [['createdAt', 'DESC']],
          include: [{ model: Company, attributes: ['name'] }]
        }),
        Review.findAll({
          limit: 5,
          order: [['createdAt', 'DESC']],
          include: [{ model: Company, attributes: ['name'] }]
        })
      ]).catch(error => {
        console.error('Error getting recent activity:', error);
        throw error;
      });

      const response = {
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
      };

      console.log('Sending dashboard response:', response);
      res.json(response);
    } catch (error) {
      handleError(error, res);
    }
  },

  async getCompanies(req, res) {
    try {
      const { page = 1, limit = 10, search = '', filter = 'all' } = req.query;
      const offset = (page - 1) * limit;

      let where = {};
      if (search) {
        where.name = { [Op.iLike]: `%${search}%` };
      }
      if (filter === 'unverified') {
        where.isVerified = false;
      }

      const companies = await Company.findAndCountAll({
        where,
        limit: parseInt(limit),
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
    } catch (error) {
      handleError(error, res);
    }
  },

  async updateCompanyStatus(req, res) {
    try {
      const { companyId } = req.params;
      const { isVerified, verificationNotes } = req.body;

      const company = await Company.findByPk(companyId);
      if (!company) {
        return res.status(404).json({
          status: 'error',
          message: 'Company not found'
        });
      }

      await company.update({
        isVerified,
        verificationNotes,
        verifiedAt: isVerified ? new Date() : null,
        verifiedBy: isVerified ? req.user.id : null
      });

      res.json({
        status: 'success',
        data: company
      });
    } catch (error) {
      handleError(error, res);
    }
  }
};

export { adminController };