import { Job, Company } from '../models/index.js';
import { validateJobInput } from '../utils/validation.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (Employers only)
export const createJob = async (req, res) => {
  try {
    console.log('Create job request:', {
      user: req.user,
      body: req.body
    });

    // Validate user is an employer
    if (req.user.role !== 'employer') {
      return res.status(403).json({
        error: 'Only employers can create job postings'
      });
    }

    // Validate input
    const validationError = validateJobInput(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    // Get employer's company
    const company = await Company.findOne({
      where: { employerId: req.user.id }
    });

    if (!company) {
      return res.status(400).json({
        error: 'You must create a company profile before posting jobs'
      });
    }

    // Set default status to published for testing
    const jobData = {
      ...req.body,
      employerId: req.user.id,
      companyId: company.id,
      companyName: company.name,
      status: 'published'
    };

    console.log('Creating job with data:', jobData);

    const job = await Job.create(jobData);
    console.log('Job created successfully:', job.toJSON());

    res.status(201).json(job);
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({
      error: 'Error creating job posting'
    });
  }
};

// @desc    Get all jobs with filters
// @route   GET /api/jobs
// @access  Public
export const getJobs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      location,
      type,
      experienceLevel,
      minSalary,
      maxSalary,
      skills,
      isRemote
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

    // Text search conditions
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { companyName: { [Op.like]: `%${search}%` } }
      ];
    }

    // Location filter
    if (location) {
      where.location = { [Op.like]: `%${location}%` };
    }

    // Job type validation and filter
    if (type) {
      const validTypes = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          error: 'Invalid job type'
        });
      }
      where.type = type;
    }

    // Experience level validation and filter
    if (experienceLevel) {
      const validLevels = ['entry', 'intermediate', 'senior', 'lead', 'manager'];
      if (!validLevels.includes(experienceLevel)) {
        return res.status(400).json({
          error: 'Invalid experience level'
        });
      }
      where.experienceLevel = experienceLevel;
    }

    // Salary range validation and filter
    if (minSalary || maxSalary) {
      const min = parseInt(minSalary);
      const max = parseInt(maxSalary);
      
      if ((minSalary && isNaN(min)) || (maxSalary && isNaN(max))) {
        return res.status(400).json({
          error: 'Invalid salary range values'
        });
      }

      try {
        // For SQLite, we'll fetch all matching jobs first then filter by salary
        const allMatchingJobs = await Job.findAll({
          where: { ...where },
          order: [['createdAt', 'DESC']]
        });

        // Filter jobs by salary range in memory
        const filteredJobs = allMatchingJobs.filter(job => {
          const salaryRange = job.salaryRange;
          if (!salaryRange) return false;
          
          if (min && max) {
            return salaryRange.min >= min && salaryRange.max <= max;
          } else if (min) {
            return salaryRange.min >= min;
          } else if (max) {
            return salaryRange.max <= max;
          }
          return true;
        });

        // Calculate pagination
        const totalJobs = filteredJobs.length;
        const totalPages = Math.ceil(totalJobs / limitNum);
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = startIndex + limitNum;
        const paginatedJobs = filteredJobs.slice(startIndex, endIndex);

        // Return paginated results
        return res.json({
          jobs: paginatedJobs,
          pagination: {
            totalJobs,
            totalPages,
            currentPage: pageNum,
            hasMore: pageNum * limitNum < totalJobs
          },
          filters: {
            applied: {
              search,
              location,
              type,
              experienceLevel,
              minSalary,
              maxSalary,
              skills: skills ? (Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())) : [],
              isRemote
            }
          }
        });
      } catch (error) {
        console.error('Error filtering by salary range:', error);
        throw error; // This will be caught by the outer try-catch
      }
    }

    // Skills filter
    let processedSkills = [];
    if (skills) {
      processedSkills = Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim());
      where.skills = { [Op.overlap]: processedSkills };
    }

    // Remote work filter
    if (isRemote !== undefined) {
      where.isRemote = isRemote === 'true';
    }

    // Status filter - only show published jobs
    where.status = 'published';

    // Execute query with pagination
    const offset = (pageNum - 1) * limitNum;
    
    console.log('Executing job search with filters:', {
      where,
      limit: limitNum,
      offset,
      page: pageNum
    });

    try {
      const jobs = await Job.findAndCountAll({
        where,
        limit: limitNum,
        offset,
        order: [['createdAt', 'DESC']],
        attributes: {
          exclude: ['metaData'] // Exclude unnecessary data
        }
      });

      // Format response
      const response = {
        jobs: jobs.rows,
        pagination: {
          totalJobs: jobs.count,
          totalPages: Math.ceil(jobs.count / limitNum),
          currentPage: pageNum,
          hasMore: pageNum * limitNum < jobs.count
        },
        filters: {
          applied: {
            search,
            location,
            type,
            experienceLevel,
            minSalary,
            maxSalary,
            skills: skills ? (Array.isArray(skills) ? skills : skills.split(',').map(s => s.trim())) : [],
            isRemote
          }
        }
      };

      res.json(response);
    } catch (error) {
      console.error('Error executing job search:', error);
      throw error; // This will be caught by the outer try-catch
    }
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({
      error: 'Error fetching job postings',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findOne({
      where: {
        id: req.params.id,
        status: 'published'
      }
    });

    if (!job) {
      return res.status(404).json({
        error: 'Job not found'
      });
    }

    // Increment view count
    job.viewCount += 1;
    await job.save();

    res.json(job);
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({
      error: 'Error fetching job posting'
    });
  }
};

// @desc    Update job posting
// @route   PUT /api/jobs/:id
// @access  Private (Job owner only)
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      where: {
        id: req.params.id,
        employerId: req.user.id
      }
    });

    if (!job) {
      return res.status(404).json({
        error: 'Job not found or unauthorized'
      });
    }

    // Validate input
    const validationError = validateJobInput(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    // Update job
    await job.update(req.body);
    res.json(job);
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({
      error: 'Error updating job posting'
    });
  }
};

// @desc    Delete job posting
// @route   DELETE /api/jobs/:id
// @access  Private (Job owner only)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOne({
      where: {
        id: req.params.id,
        employerId: req.user.id
      }
    });

    if (!job) {
      return res.status(404).json({
        error: 'Job not found or unauthorized'
      });
    }

    await job.destroy();
    res.json({ message: 'Job posting deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({
      error: 'Error deleting job posting'
    });
  }
};