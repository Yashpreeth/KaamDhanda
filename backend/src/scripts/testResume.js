import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://127.0.0.1:5000/api';
let token = '';
let userId = '';

// Test user credentials
const testUser = {
  email: 'test.resume@example.com',
  password: 'Test123!@#',
  firstName: 'Test',
  lastName: 'Resume',
  role: 'student',
  phone: '+1234567890'
};

// Helper function to log test results
const logResult = (testName, success, error = null) => {
  if (success) {
    console.log(`✓ ${testName}`);
  } else {
    console.log(`✗ ${testName}`);
    if (error) {
      if (error.response) {
        console.error('  Error Response:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data
        });
      } else if (error.request) {
        console.error('  Request was made but no response received');
        console.error('  Error:', error.message);
      } else {
        console.error('  Error:', error.message);
      }
    }
  }
};

// Create a test PDF file
const createTestPDF = async () => {
  const testPDFPath = path.join(process.cwd(), 'test-resume.pdf');
  const PDFDocument = (await import('pdfkit')).default;
  
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const stream = fs.createWriteStream(testPDFPath);
    
    doc.pipe(stream);
    
    // Add content to PDF
    doc.fontSize(25).text('Test Resume', 100, 100);
    doc.fontSize(12).text('This is a test resume generated for testing the resume upload functionality.', 100, 150);
    doc.fontSize(14).text('Skills:', 100, 200);
    doc.fontSize(12).text('- JavaScript\n- Node.js\n- React\n- Express\n- SQL', 120, 220);
    
    // Finalize PDF file
    doc.end();
    
    stream.on('finish', () => resolve(testPDFPath));
    stream.on('error', reject);
  });
};

// Test authentication
const testAuth = async () => {
  try {
    console.log('\nTesting Authentication...');
    console.log('Registration payload:', JSON.stringify(testUser, null, 2));

    // Try to delete existing user first
    try {
      const loginRes = await axios.post(`${API_URL}/auth/login`, {
        email: testUser.email,
        password: testUser.password
      });
      console.log('Found existing test user, attempting to clean up...');
      
      const config = {
        headers: { Authorization: `Bearer ${loginRes.data.token}` }
      };
      await axios.delete(`${API_URL}/profile/me`, config);
      await axios.delete(`${API_URL}/auth/me`, config);
      console.log('Successfully cleaned up existing test user');
    } catch (error) {
      console.log('No existing test user found, proceeding with registration...');
    }

    // Register
    const registerRes = await axios.post(`${API_URL}/auth/register`, testUser);
    logResult('User Registration', true);
    userId = registerRes.data.id;

    // Login
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });
    token = loginRes.data.token;
    logResult('User Login', true);
  } catch (error) {
    logResult('Authentication', false, error);
    process.exit(1);
  }
};

// Test resume management
const testResume = async () => {
  let firstResumeId = null;
  let secondResumeId = null;
  let testPDFPath = null;
  
  try {
    const config = {
      headers: { 
        Authorization: `Bearer ${token}`
      }
    };

    // Create test PDF
    testPDFPath = await createTestPDF();
    console.log('Created test PDF:', testPDFPath);

    // Upload first resume
    console.log('\nPreparing first resume upload...');
    const formData = new FormData();
    
    // Read file into buffer with retries
    console.log('Reading file into buffer...');
    let fileBuffer;
    let stats;
    const maxRetries = 3;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        fileBuffer = await fs.promises.readFile(testPDFPath);
        stats = await fs.promises.stat(testPDFPath);
        console.log('File read complete. Size:', stats.size, 'bytes');
        break;
      } catch (error) {
        console.error(`Attempt ${i + 1}/${maxRetries} failed:`, error.message);
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Validate file size
    if (stats.size > 5 * 1024 * 1024) {
      throw new Error('File size exceeds 5MB limit');
    }
    
    // Create readable stream instead of buffer
    const fileStream = fs.createReadStream(testPDFPath);
    formData.append('resume', fileStream, {
      filename: 'test-resume.pdf',
      contentType: 'application/pdf',
      knownLength: stats.size
    });
    formData.append('version', 'v1');

    console.log('Starting first resume upload...');
    console.log('Request URL:', `${API_URL}/profile/resume`);
    
    const headers = {
      ...config.headers,
      ...formData.getHeaders(),
      'Accept': 'application/json'
    };
    
    console.log('Request headers:', headers);

    const uploadRes = await axios.post(
      `${API_URL}/profile/resume`,
      formData,
      {
        headers,
        maxContentLength: 10 * 1024 * 1024,
        maxBodyLength: 10 * 1024 * 1024,
        timeout: 60000,
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload Progress: ${percentCompleted}%`);
        },
        validateStatus: (status) => status >= 200 && status < 500
      }
    );
    
    if (uploadRes.status >= 400) {
      throw new Error(`Upload failed with status ${uploadRes.status}: ${JSON.stringify(uploadRes.data)}`);
    }
    
    firstResumeId = uploadRes.data.id;
    logResult('Upload First Resume', true);

    // Get all resumes
    const resumes = await axios.get(`${API_URL}/profile/resume`, config);
    logResult('Get Resumes', true);
    console.log('\nUploaded Resumes:', JSON.stringify(resumes.data, null, 2));

    // Upload second resume
    console.log('\nPreparing second resume upload...');
    const formData2 = new FormData();
    const fileBuffer2 = await fs.promises.readFile(testPDFPath);
    const stats2 = await fs.promises.stat(testPDFPath);
    
    formData2.append('resume', Buffer.from(fileBuffer2), {
      filename: 'test-resume-2.pdf',
      contentType: 'application/pdf',
      knownLength: stats2.size
    });
    formData2.append('version', 'v2');

    console.log('Starting second resume upload...');
    const upload2Res = await axios.post(
      `${API_URL}/profile/resume`,
      formData2,
      {
        headers: {
          ...config.headers,
          ...formData2.getHeaders(),
          'Accept': 'application/json'
        },
        maxContentLength: 10 * 1024 * 1024,
        maxBodyLength: 10 * 1024 * 1024,
        timeout: 60000,
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload Progress: ${percentCompleted}%`);
        },
        validateStatus: (status) => status >= 200 && status < 500
      }
    );
    
    if (upload2Res.status >= 400) {
      throw new Error(`Second upload failed with status ${upload2Res.status}: ${JSON.stringify(upload2Res.data)}`);
    }
    
    secondResumeId = upload2Res.data.id;
    logResult('Upload Second Resume', true);

    // Set second resume as primary
    const setPrimaryRes = await axios.patch(
      `${API_URL}/profile/resume/${secondResumeId}/primary`,
      {},
      config
    );
    
    if (setPrimaryRes.status >= 400) {
      throw new Error(`Set primary failed with status ${setPrimaryRes.status}: ${JSON.stringify(setPrimaryRes.data)}`);
    }
    
    logResult('Set Primary Resume', true);

    // Verify primary status
    const updatedResumes = await axios.get(`${API_URL}/profile/resume`, config);
    const primaryResume = updatedResumes.data.find(r => r.isPrimary);
    console.log('\nPrimary Resume:', JSON.stringify(primaryResume, null, 2));
    
    if (!primaryResume || primaryResume.id !== secondResumeId) {
      throw new Error('Primary resume verification failed');
    }
    
    logResult('Verify Primary Resume', true);

    // Download resume
    console.log('\nDownloading resume...');
    const downloadRes = await axios.get(
      `${API_URL}/profile/resume/${firstResumeId}/download`,
      {
        ...config,
        responseType: 'stream',
        timeout: 30000
      }
    );
    logResult('Download Resume', true);

    // Delete resumes
    const deleteFirstRes = await axios.delete(`${API_URL}/profile/resume/${firstResumeId}`, config);
    if (deleteFirstRes.status >= 400) {
      throw new Error(`Delete first resume failed with status ${deleteFirstRes.status}`);
    }
    logResult('Delete First Resume', true);

    const deleteSecondRes = await axios.delete(`${API_URL}/profile/resume/${secondResumeId}`, config);
    if (deleteSecondRes.status >= 400) {
      throw new Error(`Delete second resume failed with status ${deleteSecondRes.status}`);
    }
    logResult('Delete Second Resume', true);

  } catch (error) {
    console.error('Resume Management error:', error.message);
    if (error.response) {
      console.error('Server response:', error.response.data);
    }
    logResult('Resume Management', false, error);
  } finally {
    // Clean up test PDF
    if (testPDFPath) {
      try {
        await fs.promises.unlink(testPDFPath);
        console.log('Cleaned up test PDF file');
      } catch (error) {
        console.error('Error cleaning up test PDF:', error.message);
      }
    }
  }
};

// Run all tests
const runTests = async () => {
  console.log('\nStarting Resume Management Tests...\n');
  
  try {
    await testAuth();
    await testResume();
    
    console.log('\nAll tests completed.\n');
  } catch (error) {
    console.error('\nTest suite failed:', error);
  }
};

runTests();