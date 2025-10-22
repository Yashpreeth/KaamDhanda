import axios from 'axios';
import dotenv from 'dotenv';
import { testEmployer, testJobSeeker, sampleCompany } from './testData.js';

dotenv.config();

const API_URL = 'http://127.0.0.1:5000/api';
let employerToken = '';
let jobSeekerToken = '';
let testCompanyId = '';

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

// Test company search functionality
const testCompanySearch = async () => {
  try {
    console.log('\nTesting company search functionality...');

    // Test basic search
    const searchResponse = await axios.get(`${API_URL}/companies/search`, {
      params: { query: 'Tech' }
    });
    console.log('Search results count:', searchResponse.data.companies.length);
    logResult('Basic Company Search', searchResponse.data.companies.length > 0);

    // Test industry filter
    const industryResponse = await axios.get(`${API_URL}/companies/search`, {
      params: { industry: 'Technology' }
    });
    console.log('Industry filter results count:', industryResponse.data.companies.length);
    logResult('Industry Filter', industryResponse.data.companies.length > 0);

    // Test size filter
    const sizeResponse = await axios.get(`${API_URL}/companies/search`, {
      params: { size: '51-200' }
    });
    console.log('Size filter results count:', sizeResponse.data.companies.length);
    logResult('Size Filter', sizeResponse.data.companies.length > 0);

  } catch (error) {
    logResult('Company Search Tests', false, error);
    process.exit(1);
  }
};

// Test company statistics
const testCompanyStats = async () => {
  try {
    console.log('\nTesting company statistics...');

    // Get company stats
    const statsResponse = await axios.get(`${API_URL}/companies/${testCompanyId}/stats`);
    console.log('Company statistics:', statsResponse.data);
    logResult('Get Company Stats', 
      statsResponse.data.companyInfo &&
      statsResponse.data.jobStats &&
      statsResponse.data.skillsDistribution
    );

  } catch (error) {
    logResult('Company Statistics Tests', false, error);
    process.exit(1);
  }
};

// Test company verification workflow
const testVerificationWorkflow = async () => {
  try {
    console.log('\nTesting company verification workflow...');

    // Request verification
    const verificationData = {
      documents: ['business_registration.pdf', 'tax_certificate.pdf'],
      registrationNumber: 'REG123456',
      taxId: 'TAX987654',
      notes: 'All required documents attached'
    };

    const requestResponse = await axios.post(
      `${API_URL}/companies/${testCompanyId}/verify`,
      verificationData,
      { headers: { Authorization: `Bearer ${employerToken}` } }
    );
    logResult('Request Verification', requestResponse.data.status === 'pending');

    // Get verification status
    const statusResponse = await axios.get(
      `${API_URL}/companies/${testCompanyId}/verification`,
      { headers: { Authorization: `Bearer ${employerToken}` } }
    );
    logResult('Get Verification Status', statusResponse.data.status === 'pending');

    // Test unauthorized verification status access
    try {
      await axios.get(
        `${API_URL}/companies/${testCompanyId}/verification`,
        { headers: { Authorization: `Bearer ${jobSeekerToken}` } }
      );
      throw new Error('Job seeker should not access verification details');
    } catch (error) {
      if (!error.response?.data?.error?.includes('Unauthorized')) throw error;
      logResult('Prevent Unauthorized Verification Access', true);
    }

  } catch (error) {
    logResult('Verification Workflow Tests', false, error);
    process.exit(1);
  }
};

// Run all tests
const runTests = async () => {
  console.log('\nStarting Company Feature Tests...\n');
  
  try {
    // Get authentication tokens from environment
    employerToken = process.env.TEST_EMPLOYER_TOKEN;
    jobSeekerToken = process.env.TEST_JOBSEEKER_TOKEN;
    testCompanyId = process.env.TEST_COMPANY_ID;

    if (!employerToken || !jobSeekerToken || !testCompanyId) {
      throw new Error('Required test data not found in environment variables');
    }

    await testCompanySearch();
    await testCompanyStats();
    await testVerificationWorkflow();
    
    console.log('\n✨ All company feature tests completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Test suite failed:', error);
    process.exit(1);
  }
};

// Run the test suite
runTests();