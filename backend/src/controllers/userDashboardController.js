import JobApplication from '../models/JobApplication.js';
import SavedJob from '../models/SavedJob.js';
import Job from '../models/Job.js';
import Company from '../models/Company.js';
import { ApiError } from '../utils/ApiError.js';
import { Op } from 'sequelize';

export const userDashboardController = {
  // Get user's dashboard overview
  async getDashboardOverview(req, res) {
    const userId = req.user.id;

    const [applications, savedJobs, recentApplications, upcomingInterviews] = await Promise.all([
      JobApplication.count({ where: { userId } }),
      SavedJob.count({ where: { userId } }),
      JobApplication.findAll({
        where: { userId },
        limit: 5,
        order: [['appliedAt', 'DESC']],
        include: [
          {
            model: Job,
            include: [{ model: Company, attributes: ['name'] }]
          }
        ]
      }),
      JobApplication.findAll({
        where: {
          userId,
          status: 'interviewed',
          lastStatusUpdateAt: {
            [Op.gte]: new Date(new Date() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        },
        include: [
          {
            model: Job,
            include: [{ model: Company, attributes: ['name'] }]
          }
        ]
      })
    ]);

    res.json({
      status: 'success',
      data: {
        stats: {
          totalApplications: applications,
          savedJobs: savedJobs
        },
        recentActivity: {
          applications: recentApplications,
          upcomingInterviews
        }
      }
    });
  },

  // Get user's job applications with filtering and pagination
  async getJobApplications(req, res) {
    const userId = req.user.id;
    const { page = 1, limit = 10, status, search } = req.query;
    const offset = (page - 1) * limit;

    let where = { userId };
    if (status) {
      where.status = status;
    }

    let jobWhere = {};
    if (search) {
      jobWhere = {
        [Op.or]: [
          { title: { [Op.iLike]: `%${search}%` } },
          { '$Company.name$': { [Op.iLike]: `%${search}%` } }
        ]
      };
    }

    const applications = await JobApplication.findAndCountAll({
      where,
      limit,
      offset,
      order: [['appliedAt', 'DESC']],
      include: [
        {
          model: Job,
          where: jobWhere,
          include: [{ model: Company, attributes: ['name', 'logo'] }]
        }
      ]
    });

    res.json({
      status: 'success',
      data: {
        applications: applications.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(applications.count / limit),
          total: applications.count
        }
      }
    });
  },

  // Get user's saved jobs
  async getSavedJobs(req, res) {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const savedJobs = await SavedJob.findAndCountAll({
      where: { userId },
      limit,
      offset,
      order: [['savedAt', 'DESC']],
      include: [
        {
          model: Job,
          include: [{ model: Company, attributes: ['name', 'logo'] }]
        }
      ]
    });

    res.json({
      status: 'success',
      data: {
        savedJobs: savedJobs.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(savedJobs.count / limit),
          total: savedJobs.count
        }
      }
    });
  },

  // Save a job
  async saveJob(req, res) {
    const { jobId } = req.params;
    const userId = req.user.id;
    const { notes } = req.body;

    // Check if job exists
    const job = await Job.findByPk(jobId);
    if (!job) {
      throw new ApiError(404, 'Job not found');
    }

    // Check if already saved
    const existing = await SavedJob.findOne({
      where: { userId, jobId }
    });

    if (existing) {
      throw new ApiError(400, 'Job already saved');
    }

    const savedJob = await SavedJob.create({
      userId,
      jobId,
      notes
    });

    res.status(201).json({
      status: 'success',
      data: savedJob
    });
  },

  // Remove saved job
  async removeSavedJob(req, res) {
    const { jobId } = req.params;
    const userId = req.user.id;

    const deleted = await SavedJob.destroy({
      where: { userId, jobId }
    });

    if (!deleted) {
      throw new ApiError(404, 'Saved job not found');
    }

    res.json({
      status: 'success',
      message: 'Job removed from saved jobs'
    });
  },

  // Get application status
  async getApplicationStatus(req, res) {
    const { applicationId } = req.params;
    const userId = req.user.id;

    const application = await JobApplication.findOne({
      where: { id: applicationId, userId },
      include: [
        {
          model: Job,
          include: [{ model: Company, attributes: ['name', 'logo'] }]
        }
      ]
    });

    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    res.json({
      status: 'success',
      data: application
    });
  },

  // Update application (e.g., withdraw application)
  async updateApplication(req, res) {
    const { applicationId } = req.params;
    const userId = req.user.id;
    const { action } = req.body;

    const application = await JobApplication.findOne({
      where: { id: applicationId, userId }
    });

    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    if (action === 'withdraw' && application.status !== 'rejected' && application.status !== 'accepted') {
      application.status = 'withdrawn';
      await application.save();
    }

    res.json({
      status: 'success',
      data: application
    });
  }
};

export default userDashboardController;