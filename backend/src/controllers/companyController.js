import { Company, Job } from '../models/index.js';
import { validateCompanyInput } from '../utils/companyValidation.js';

// @desc    Create a new company profile
// @route   POST /api/companies
// @access  Private (Employers only)
export const createCompany = async (req, res) => {
  try {
    // Validate user is an employer
    if (req.user.role !== 'employer') {
      return res.status(403).json({
        error: 'Only employers can create company profiles'
      });
    }

    // Check if employer already has a company
    const existingCompany = await Company.findOne({
      where: { employerId: req.user.id }
    });

    if (existingCompany) {
      return res.status(400).json({
        error: 'You already have a company profile'
      });
    }

    // Validate input
    const validationError = validateCompanyInput(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    // Create company profile
    const company = await Company.create({
      ...req.body,
      employerId: req.user.id
    });

    res.status(201).json(company.toPublicJSON());
  } catch (error) {
    console.error('Error creating company:', error);
    res.status(500).json({
      error: 'Error creating company profile'
    });
  }
};

// @desc    Get company profile by ID
// @route   GET /api/companies/:id
// @access  Public
export const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findOne({
      where: { id: req.params.id },
      include: [{
        model: Job,
        as: 'jobListings',
        where: { status: 'published' },
        required: false
      }]
    });

    if (!company) {
      return res.status(404).json({
        error: 'Company not found'
      });
    }

    res.json({
      ...company.toPublicJSON(),
      jobCount: company.jobListings ? company.jobListings.length : 0
    });
  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({
      error: 'Error fetching company profile'
    });
  }
};

// @desc    Update company profile
// @route   PUT /api/companies/:id
// @access  Private (Company owner only)
export const updateCompany = async (req, res) => {
  try {
    const company = await Company.findOne({
      where: {
        id: req.params.id,
        employerId: req.user.id
      }
    });

    if (!company) {
      return res.status(404).json({
        error: 'Company not found or unauthorized'
      });
    }

    // Validate input
    const validationError = validateCompanyInput({
      ...company.toJSON(),
      ...req.body
    });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    // Update company
    await company.update(req.body);
    res.json(company.toPublicJSON());
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({
      error: 'Error updating company profile'
    });
  }
};

// @desc    Get all companies with filters
// @route   GET /api/companies
// @access  Public
export const getCompanies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      industry,
      size
    } = req.query;

    // Validate pagination parameters
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    if (isNaN(pageNum) || isNaN(limitNum) || pageNum < 1 || limitNum < 1) {
      return res.status(400).json({
        error: 'Invalid pagination parameters'
      });
    }

    // Build filter conditions
    const where = {};
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }
    if (industry) where.industry = industry;
    if (size) where.size = size;

    // Show all companies for now
    // where.verificationStatus = 'verified';

    // Execute query with pagination
    const offset = (pageNum - 1) * limitNum;
    const companies = await Company.findAndCountAll({
      where,
      limit: limitNum,
      offset,
      order: [['name', 'ASC']],
      include: [{
        model: Job,
        as: 'jobListings',
        where: { status: 'published' },
        required: false,
        attributes: []
      }]
    });

    // Format response
    const response = {
      companies: companies.rows.map(company => ({
        ...company.toPublicJSON(),
        jobCount: company.jobListings ? company.jobListings.length : 0
      })),
      pagination: {
        totalCompanies: companies.count,
        totalPages: Math.ceil(companies.count / limitNum),
        currentPage: pageNum,
        hasMore: pageNum * limitNum < companies.count
      }
    };

    res.json(response);
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({
      error: 'Error fetching companies'
    });
  }
};