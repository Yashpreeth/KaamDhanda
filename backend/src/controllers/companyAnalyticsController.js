import { Company, Job } from '../models/index.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';

// @desc    Get company statistics
// @route   GET /api/companies/:id/stats
// @access  Public
export const getCompanyStats = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) {
      return res.status(404).json({
        error: 'Company not found'
      });
    }

    // Get job statistics
    const jobStats = await Job.findAll({
      where: {
        companyId: company.id
      },
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('AVG', sequelize.col('viewCount')), 'avgViews'],
        [sequelize.fn('AVG', sequelize.col('applicationCount')), 'avgApplications']
      ],
      group: ['status']
    });

    // Get top job locations
    const topLocations = await Job.findAll({
      where: {
        companyId: company.id,
        status: 'published'
      },
      attributes: [
        'location',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['location'],
      order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
      limit: 5
    });

    // Get required skills distribution
    const skillsDistribution = await Job.findAll({
      where: {
        companyId: company.id,
        status: 'published'
      },
      attributes: [
        [sequelize.fn('UNNEST', sequelize.col('skills')), 'skill'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['skill'],
      order: [[sequelize.fn('COUNT', sequelize.col('id')), 'DESC']],
      limit: 10
    });

    // Get salary ranges
    const salaryStats = await Job.findAll({
      where: {
        companyId: company.id,
        status: 'published'
      },
      attributes: [
        [sequelize.fn('MIN', sequelize.col('salaryRange.min')), 'minSalary'],
        [sequelize.fn('MAX', sequelize.col('salaryRange.max')), 'maxSalary'],
        [sequelize.fn('AVG', sequelize.col('salaryRange.min')), 'avgMinSalary'],
        [sequelize.fn('AVG', sequelize.col('salaryRange.max')), 'avgMaxSalary']
      ]
    });

    res.json({
      companyInfo: {
        name: company.name,
        verificationStatus: company.verificationStatus,
        industry: company.industry,
        size: company.size
      },
      jobStats: {
        byStatus: jobStats,
        engagement: {
          avgViews: jobStats.reduce((acc, stat) => acc + (stat.dataValues.avgViews || 0), 0),
          avgApplications: jobStats.reduce((acc, stat) => acc + (stat.dataValues.avgApplications || 0), 0)
        }
      },
      topLocations,
      skillsDistribution,
      salaryStats: salaryStats[0],
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Error fetching company statistics:', error);
    res.status(500).json({
      error: 'Error fetching company statistics'
    });
  }
};

// @desc    Advanced company search
// @route   GET /api/companies/search
// @access  Public
export const searchCompanies = async (req, res) => {
  try {
    const {
      query,
      industry,
      size,
      location,
      minJobs,
      foundedAfter,
      foundedBefore,
      isRemote,
      sort = 'relevance',
      page = 1,
      limit = 10
    } = req.query;

    const where = {};
    const having = {};

    // Text search
    if (query) {
      where[Op.or] = [
        { name: { [Op.like]: `%${query}%` } },
        { description: { [Op.like]: `%${query}%` } },
        { industry: { [Op.like]: `%${query}%` } }
      ];
    }

    // Filters
    if (industry) where.industry = industry;
    if (size) where.size = size;
    if (location) where.headquarters = { [Op.like]: `%${location}%` };
    if (foundedAfter) where.foundedYear = { [Op.gte]: parseInt(foundedAfter) };
    if (foundedBefore) where.foundedYear = { ...where.foundedYear, [Op.lte]: parseInt(foundedBefore) };

    // Job-related filters
    const jobWhere = {};
    if (isRemote !== undefined) jobWhere.isRemote = isRemote === 'true';

    // Minimum number of active jobs
    if (minJobs) {
      having['jobCount'] = { [Op.gte]: parseInt(minJobs) };
    }

    // Execute search
    const companies = await Company.findAndCountAll({
      where,
      include: [{
        model: Job,
        as: 'jobListings',
        where: { ...jobWhere, status: 'published' },
        required: false,
        attributes: []
      }],
      attributes: {
        include: [
          [sequelize.fn('COUNT', sequelize.col('jobListings.id')), 'jobCount'],
          [sequelize.fn('AVG', sequelize.col('jobListings.viewCount')), 'avgJobViews']
        ]
      },
      group: ['Company.id'],
      having,
      order: [
        sort === 'jobs' ? [sequelize.literal('jobCount'), 'DESC'] :
        sort === 'views' ? [sequelize.literal('avgJobViews'), 'DESC'] :
        sort === 'name' ? ['name', 'ASC'] :
        sort === 'founded' ? ['foundedYear', 'DESC'] :
        [sequelize.literal('jobCount'), 'DESC']
      ],
      limit,
      offset: (page - 1) * limit,
      subQuery: false
    });

    res.json({
      companies: companies.rows.map(company => ({
        ...company.toPublicJSON(),
        jobCount: parseInt(company.get('jobCount')),
        avgJobViews: parseFloat(company.get('avgJobViews'))
      })),
      pagination: {
        total: companies.count.length,
        totalPages: Math.ceil(companies.count.length / limit),
        currentPage: parseInt(page),
        hasMore: page * limit < companies.count.length
      }
    });
  } catch (error) {
    console.error('Error searching companies:', error);
    res.status(500).json({
      error: 'Error searching companies'
    });
  }
};