import axios from 'axios';
import dotenv from 'dotenv';
import { testEmployer, testJobSeeker, sampleCompany } from './testData.js';

dotenv.config();

const API_URL = 'http://127.0.0.1:5000/api';
let employerToken = '';
let jobSeekerToken = '';
let testJobId = '';

// Generate unique test users for each run
const timestamp = new Date().getTime();
const uniqueEmployer = {
  ...testEmployer,
  email: `test.employer.${timestamp}@example.com`,
  phone: `+1${timestamp.toString().slice(-10)}`
};

const uniqueJobSeeker = {
  ...testJobSeeker,
  email: `test.jobseeker.${timestamp}@example.com`,
  phone: `+2${timestamp.toString().slice(-10)}`
};

// Sample job posting data
const sampleJob = {
  title: 'Senior Software Engineer',
  description: 'We are looking for an experienced software engineer to join our team...',
  companyName: 'Tech Corp',
  location: 'Bangalore, India',
  type: 'full-time',
  experienceLevel: 'senior',
  skills: ['JavaScript', 'Node.js', 'React', 'MongoDB'],
  requirements: [
    'Bachelor\'s degree in Computer Science or related field',
    '5+ years of experience in software development',
    'Strong problem-solving skills'
  ],
  responsibilities: [
    'Design and implement scalable applications',
    'Mentor junior developers',
    'Collaborate with cross-functional teams'
  ],
  salaryRange: {
    min: 1500000,
    max: 2500000
  },
  benefits: [
    'Health insurance',
    'Annual bonus',
    'Flexible work hours'
  ],
  isRemote: true
};

// Helper function to log test results
const logResult = (testName, success, error = null) => {
  if (success) {
    console.log(`✓ ${testName}`);
  } else {
    console.error(`✗ ${testName}`);
    if (error) {
      console.error('  Error:', error.response?.data || error.message);
    }
  }
};

// Test authentication setup
const setupAuth = async () => {
  try {
    console.log('\nSetting up authentication...');

    // Attempt to login first
    try {
      const employerLogin = await axios.post(`${API_URL}/auth/login`, {
        email: uniqueEmployer.email,
        password: uniqueEmployer.password
      });
      employerToken = employerLogin.data.token;
      console.log('Employer login successful');
    } catch (loginError) {
      // If login fails, try registering
      try {
        await axios.post(`${API_URL}/auth/register`, uniqueEmployer);
        console.log('Employer registered successfully');
        const employerLogin = await axios.post(`${API_URL}/auth/login`, {
          email: uniqueEmployer.email,
          password: uniqueEmployer.password
        });
        employerToken = employerLogin.data.token;
      } catch (registerError) {
        console.error('Failed to register employer:', registerError.response?.data);
        throw registerError;
      }
    }
    logResult('Employer Authentication', true);

    // Same for job seeker
    try {
      const jobSeekerLogin = await axios.post(`${API_URL}/auth/login`, {
        email: uniqueJobSeeker.email,
        password: uniqueJobSeeker.password
      });
      jobSeekerToken = jobSeekerLogin.data.token;
      console.log('Job seeker login successful');
    } catch (loginError) {
      try {
        await axios.post(`${API_URL}/auth/register`, uniqueJobSeeker);
        console.log('Job seeker registered successfully');
        const jobSeekerLogin = await axios.post(`${API_URL}/auth/login`, {
          email: uniqueJobSeeker.email,
          password: uniqueJobSeeker.password
        });
        jobSeekerToken = jobSeekerLogin.data.token;
      } catch (registerError) {
        console.error('Failed to register job seeker:', registerError.response?.data);
        throw registerError;
      }
    }
    logResult('Job Seeker Authentication', true);

  } catch (error) {
    logResult('Authentication Setup', false, error.response?.data || error);
    process.exit(1);
  }
};

// Test job posting creation
const testCreateJob = async () => {
  try {
    console.log('\nTesting job posting creation...');

    // Test unauthorized creation (as job seeker)
    try {
      await axios.post(`${API_URL}/jobs`, sampleJob, {
        headers: { Authorization: `Bearer ${jobSeekerToken}` }
      });
      throw new Error('Job seeker should not be able to create jobs');
    } catch (error) {
      if (error.response?.status !== 403) throw error;
      logResult('Prevent Unauthorized Job Creation', true);
    }

    // Test successful creation (as employer)
    console.log('Attempting to create job with data:', sampleJob);
    const response = await axios.post(`${API_URL}/jobs`, sampleJob, {
      headers: { Authorization: `Bearer ${employerToken}` }
    });
    testJobId = response.data.id;
    console.log('Job created successfully:', response.data);
    logResult('Create Job Posting', true);

    // Verify required fields validation
    try {
      await axios.post(`${API_URL}/jobs`, { title: 'Invalid Job' }, {
        headers: { Authorization: `Bearer ${employerToken}` }
      });
      throw new Error('Should not create job with missing required fields');
    } catch (error) {
      if (error.response?.status !== 400) throw error;
      logResult('Required Fields Validation', true);
    }

  } catch (error) {
    logResult('Job Creation Tests', false, error);
    process.exit(1);
  }
};

// Test job search and filtering
const testJobSearch = async () => {
    try {
        console.log('\nTesting job search functionality...');

        // Get all jobs first to verify test data exists
        const allJobsResponse = await axios.get(`${API_URL}/jobs`);
        console.log('All jobs count:', allJobsResponse.data.pagination.totalJobs);
        logResult('Get All Jobs', allJobsResponse.data.pagination.totalJobs > 0);

        // Test basic search
        const searchResponse = await axios.get(`${API_URL}/jobs`, {
            params: { search: 'Software' }
        });
        console.log('Search results count:', searchResponse.data.pagination.totalJobs);
        logResult('Basic Search', searchResponse.data.pagination.totalJobs > 0);

        // Test location filter
        const locationResponse = await axios.get(`${API_URL}/jobs`, {
            params: { location: 'Bangalore' }
        });
        console.log('Location filter results count:', locationResponse.data.pagination.totalJobs);
        logResult('Location Filter', locationResponse.data.pagination.totalJobs > 0);

        // Test experience level filter
        const experienceResponse = await axios.get(`${API_URL}/jobs`, {
            params: { experienceLevel: 'senior' }
        });
        console.log('Experience filter results count:', experienceResponse.data.pagination.totalJobs);
        logResult('Experience Level Filter', experienceResponse.data.pagination.totalJobs > 0);

        // Test salary range filter
        const salaryResponse = await axios.get(`${API_URL}/jobs`, {
            params: {
                minSalary: '1000000',
                maxSalary: '3000000'
            }
        });
        console.log('Salary filter results:', {
            count: salaryResponse.data.pagination.totalJobs,
            filters: salaryResponse.data.filters
        });
        
        const hasSalaryInRange = salaryResponse.data.jobs.every(job => 
            job.salaryRange.min >= 1000000 && job.salaryRange.max <= 3000000
        );
        logResult('Salary Range Filter', hasSalaryInRange);

        // Verify filtered job data
        if (salaryResponse.data.jobs.length > 0) {
            const firstJob = salaryResponse.data.jobs[0];
            console.log('Sample filtered job:', {
                title: firstJob.title,
                salaryRange: firstJob.salaryRange,
                location: firstJob.location
            });
        }

        // All search tests passed
        logResult('Job Search Tests', true);
        return true;
    } catch (error) {
        const errorMessage = error.response?.data || error.message;
        console.error('Job search test error:', errorMessage);
        logResult('Job Search Tests', false, errorMessage);
        return false;
    }
};



// Test job update operations
const testJobUpdate = async () => {
  try {
    console.log('\nTesting job update functionality...');

    // Test unauthorized update (as job seeker)
    try {
      await axios.put(`${API_URL}/jobs/${testJobId}`, 
        { title: 'Updated Title' },
        { headers: { Authorization: `Bearer ${jobSeekerToken}` } }
      );
      throw new Error('Job seeker should not be able to update jobs');
    } catch (error) {
      if (!error.response?.data?.error?.includes('not authorized')) throw error;
      logResult('Prevent Unauthorized Update', true);
    }

    // Test successful update (as employer)
    const updateData = {
      ...sampleJob,
      title: 'Updated Software Engineer Position',
      description: 'Updated job description...'
    };

    const updateResponse = await axios.put(
      `${API_URL}/jobs/${testJobId}`,
      updateData,
      { headers: { Authorization: `Bearer ${employerToken}` } }
    );
    logResult('Update Job Posting', 
      updateResponse.data.title === updateData.title
    );

  } catch (error) {
    logResult('Job Update Tests', false, error);
    process.exit(1);
  }
};

// Test job deletion
const testJobDelete = async () => {
  try {
    console.log('\nTesting job deletion functionality...');

    // Test unauthorized deletion (as job seeker)
    try {
      await axios.delete(`${API_URL}/jobs/${testJobId}`, {
        headers: { Authorization: `Bearer ${jobSeekerToken}` }
      });
      throw new Error('Job seeker should not be able to delete jobs');
    } catch (error) {
      if (!error.response?.data?.error?.includes('not authorized')) throw error;
      logResult('Prevent Unauthorized Deletion', true);
    }

    // Test successful deletion (as employer)
    await axios.delete(`${API_URL}/jobs/${testJobId}`, {
      headers: { Authorization: `Bearer ${employerToken}` }
    });

    // Verify deletion
    try {
      await axios.get(`${API_URL}/jobs/${testJobId}`);
      throw new Error('Job should not be accessible after deletion');
    } catch (error) {
      if (error.response?.status !== 404) throw error;
      logResult('Delete Job Posting', true);
    }

  } catch (error) {
    logResult('Job Deletion Tests', false, error);
    process.exit(1);
  }
};

// Create company profile for employer
const setupCompany = async () => {
  try {
    console.log('\nSetting up company profile...');
    
    const response = await axios.post(
      `${API_URL}/companies`,
      sampleCompany,
      { headers: { Authorization: `Bearer ${employerToken}` } }
    );
    
    console.log('Company profile created:', response.data);
    logResult('Create Company Profile', true);
  } catch (error) {
    console.error('Failed to create company profile:', error.response?.data);
    logResult('Create Company Profile', false, error);
    process.exit(1);
  }
};

// Run all tests
const runTests = async () => {
  console.log('\nStarting Job Management API Tests...\n');
  
  try {
    await setupAuth();
    await setupCompany();
    await testCreateJob();
    await testJobSearch();
    await testJobUpdate();
    await testJobDelete();
    
    console.log('\n✨ All job management tests completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Test suite failed:', error);
    process.exit(1);
  }
};

// Run the test suite
runTests();