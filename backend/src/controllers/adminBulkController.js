import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Review from '../models/Review.js';
import AdminActivity from '../models/AdminActivity.js';
import { Parser } from 'json2csv';
import { ApiError } from '../utils/ApiError.js';

export const adminBulkController = {
  // Bulk company operations
  async bulkUpdateCompanies(req, res) {
    const { companyIds, action, notes } = req.body;
    const isVerified = action === 'verify';

    const companies = await Company.findAll({
      where: { id: companyIds }
    });

    if (!companies.length) {
      throw new ApiError(404, 'No companies found');
    }

    await Promise.all(companies.map(company => 
      company.update({
        isVerified,
        verificationNotes: notes,
        verifiedAt: isVerified ? new Date() : null,
        verifiedBy: isVerified ? req.user.id : null
      })
    ));

    // Log admin activity
    await AdminActivity.create({
      adminId: req.user.id,
      actionType: 'BULK_ACTION',
      entityType: 'COMPANY',
      details: {
        action,
        companyIds,
        notes
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      status: 'success',
      message: `Successfully ${action}ed ${companies.length} companies`
    });
  },

  // Bulk job operations
  async bulkUpdateJobs(req, res) {
    const { jobIds, action, notes } = req.body;

    const jobs = await Job.findAll({
      where: { id: jobIds }
    });

    if (!jobs.length) {
      throw new ApiError(404, 'No jobs found');
    }

    await Promise.all(jobs.map(job => 
      job.update({
        status: action,
        adminNotes: notes,
        reviewedAt: new Date(),
        reviewedBy: req.user.id
      })
    ));

    // Log admin activity
    await AdminActivity.create({
      adminId: req.user.id,
      actionType: 'BULK_ACTION',
      entityType: 'JOB',
      details: {
        action,
        jobIds,
        notes
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      status: 'success',
      message: `Successfully ${action}ed ${jobs.length} jobs`
    });
  },

  // Bulk review operations
  async bulkUpdateReviews(req, res) {
    const { reviewIds, action, notes } = req.body;

    const reviews = await Review.findAll({
      where: { id: reviewIds }
    });

    if (!reviews.length) {
      throw new ApiError(404, 'No reviews found');
    }

    await Promise.all(reviews.map(review => 
      review.update({
        status: action,
        adminNotes: notes,
        moderatedAt: new Date(),
        moderatedBy: req.user.id
      })
    ));

    // Log admin activity
    await AdminActivity.create({
      adminId: req.user.id,
      actionType: 'BULK_ACTION',
      entityType: 'REVIEW',
      details: {
        action,
        reviewIds,
        notes
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      status: 'success',
      message: `Successfully ${action}ed ${reviews.length} reviews`
    });
  },

  // Export functionality
  async exportData(req, res) {
    const { type, format = 'csv', filters = {} } = req.body;
    let data;
    let fields;

    switch (type) {
      case 'companies':
        data = await Company.findAll({
          where: filters,
          attributes: ['id', 'name', 'website', 'industry', 'size', 'location', 'isVerified', 'createdAt']
        });
        fields = ['id', 'name', 'website', 'industry', 'size', 'location', 'isVerified', 'createdAt'];
        break;

      case 'jobs':
        data = await Job.findAll({
          where: filters,
          include: [{ model: Company, attributes: ['name'] }],
          attributes: ['id', 'title', 'status', 'type', 'location', 'salary', 'createdAt']
        });
        fields = ['id', 'title', 'status', 'type', 'location', 'salary', 'Company.name', 'createdAt'];
        break;

      case 'reviews':
        data = await Review.findAll({
          where: filters,
          include: [
            { model: Company, attributes: ['name'] },
            { model: User, attributes: ['name'] }
          ],
          attributes: ['id', 'title', 'overallRating', 'status', 'createdAt']
        });
        fields = ['id', 'title', 'overallRating', 'status', 'Company.name', 'User.name', 'createdAt'];
        break;

      default:
        throw new ApiError(400, 'Invalid export type');
    }

    // Log admin activity
    await AdminActivity.create({
      adminId: req.user.id,
      actionType: 'EXPORT_DATA',
      entityType: type.toUpperCase(),
      details: {
        format,
        filters
      },
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    if (format === 'csv') {
      const json2csvParser = new Parser({ fields });
      const csv = json2csvParser.parse(data);
      res.header('Content-Type', 'text/csv');
      res.attachment(`${type}_export_${new Date().toISOString()}.csv`);
      return res.send(csv);
    }

    res.json({
      status: 'success',
      data
    });
  },

  // Get admin activity logs
  async getActivityLogs(req, res) {
    const { page = 1, limit = 10, type, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;

    let where = {};
    if (type) {
      where.actionType = type;
    }
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const activities = await AdminActivity.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [{ model: User, attributes: ['name', 'email'] }]
    });

    res.json({
      status: 'success',
      data: {
        activities: activities.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(activities.count / limit),
          total: activities.count
        }
      }
    });
  }
};