import axios from 'axios';
import dotenv from 'dotenv';
import { testEmployer, testJobSeeker } from './testUsers.js';

dotenv.config();

const API_URL = 'http://127.0.0.1:5000/api';
let employerToken = '';
let jobSeekerToken = '';
let testCompanyId = '';

// Sample company data
const sampleCompany = {
  name: 'Tech Innovators Inc.',
  description: 'A leading technology company focused on innovative solutions in software development and artificial intelligence. We are committed to creating cutting-edge products that solve real-world problems.',
  website: 'https://techinnovators.example.com',
  size: '51-200',
  industry: 'Technology',
  foundedYear: 2020,
  headquarters: 'Bangalore, India',
  socialMedia: {
    linkedin: 'https://linkedin.com/company/techinnovators',
    twitter: 'https://twitter.com/techinnovators'
  }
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

// Test company creation
const testCreateCompany = async () => {
  try {
    console.log('\nTesting company creation...');

    // Test unauthorized creation (as job seeker)
    try {
      await axios.post(`${API_URL}/companies`, sampleCompany, {
        headers: { Authorization: `Bearer ${jobSeekerToken}` }
      });
      throw new Error('Job seeker should not be able to create companies');
    } catch (error) {
      if (!error.response?.data?.error?.includes('Only employers')) throw error;
      logResult('Prevent Unauthorized Company Creation', true);
    }

    // Test successful creation (as employer)
    console.log('Attempting to create company with data:', sampleCompany);
    const response = await axios.post(`${API_URL}/companies`, sampleCompany, {
      headers: { Authorization: `Bearer ${employerToken}` }
    });
    testCompanyId = response.data.id;
    console.log('Company created successfully:', response.data);
    logResult('Create Company Profile', true);

    // Test duplicate company creation
    try {
      await axios.post(`${API_URL}/companies`, sampleCompany, {
        headers: { Authorization: `Bearer ${employerToken}` }
      });
      throw new Error('Should not create duplicate company');
    } catch (error) {
      if (!error.response?.data?.error?.includes('already have a company profile')) throw error;
      logResult('Prevent Duplicate Company', true);
    }

  } catch (error) {
    logResult('Company Creation Tests', false, error);
    process.exit(1);
  }
};

// Test company retrieval
const testGetCompany = async () => {
  try {
    console.log('\nTesting company retrieval...');

    // Test get all companies
    const allCompaniesResponse = await axios.get(`${API_URL}/companies`);
    console.log('All companies count:', allCompaniesResponse.data.pagination.totalCompanies);
    logResult('Get All Companies', allCompaniesResponse.data.companies.length > 0);

    // Test get specific company
    const companyResponse = await axios.get(`${API_URL}/companies/${testCompanyId}`);
    logResult('Get Company By ID', companyResponse.data.name === sampleCompany.name);

    // Test company not found
    try {
      await axios.get(`${API_URL}/companies/00000000-0000-0000-0000-000000000000`);
      throw new Error('Should not find non-existent company');
    } catch (error) {
      if (error.response?.status !== 404) throw error;
      logResult('Company Not Found', true);
    }

  } catch (error) {
    logResult('Company Retrieval Tests', false, error);
    process.exit(1);
  }
};

// Test company update
const testUpdateCompany = async () => {
  try {
    console.log('\nTesting company update functionality...');

    // Test unauthorized update (as job seeker)
    try {
      await axios.put(`${API_URL}/companies/${testCompanyId}`,
        { name: 'Updated Name' },
        { headers: { Authorization: `Bearer ${jobSeekerToken}` } }
      );
      throw new Error('Job seeker should not be able to update companies');
    } catch (error) {
      if (!error.response?.data?.error?.includes('not found or unauthorized')) throw error;
      logResult('Prevent Unauthorized Update', true);
    }

    // Test successful update (as employer)
    const updateData = {
      ...sampleCompany,
      name: 'Updated Tech Innovators Inc.',
      description: 'Updated company description...'
    };

    const updateResponse = await axios.put(
      `${API_URL}/companies/${testCompanyId}`,
      updateData,
      { headers: { Authorization: `Bearer ${employerToken}` } }
    );
    logResult('Update Company Profile',
      updateResponse.data.name === updateData.name &&
      updateResponse.data.description === updateData.description
    );

  } catch (error) {
    logResult('Company Update Tests', false, error);
    process.exit(1);
  }
};

// Run all tests
const runTests = async () => {
  console.log('\nStarting Company Management API Tests...\n');

  try {
    // Get authentication tokens from previous tests or environment
    employerToken = process.env.TEST_EMPLOYER_TOKEN;
    jobSeekerToken = process.env.TEST_JOBSEEKER_TOKEN;

    if (!employerToken || !jobSeekerToken) {
      throw new Error('Test tokens not found. Please run job tests first.');
    }

    await testCreateCompany();
    await testGetCompany();
    await testUpdateCompany();

    console.log('\n✨ All company management tests completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Test suite failed:', error);
    process.exit(1);
  }
};

// Run the test suite
runTests();