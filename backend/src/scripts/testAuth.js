import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = 'http://localhost:5000/api';
let authToken = '';
let verificationToken = '';

const testAuth = async () => {
  try {
    console.log('\n=== Testing Authentication System ===\n');

    // Test 1: Register new user
    console.log('1. Testing User Registration...');
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
      email: 'test@example.com',
      password: 'Test@123',
      firstName: 'Test',
      lastName: 'User',
      role: 'student'
    });
    console.log('✓ Registration successful');
    authToken = registerResponse.data.token;

    // Test 2: Login
    console.log('\n2. Testing Login...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'test@example.com',
      password: 'Test@123'
    });
    console.log('✓ Login successful');
    authToken = loginResponse.data.token;

    // Test 3: Get current user
    console.log('\n3. Testing Get Current User...');
    const userResponse = await axios.get(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✓ Get current user successful');

    // Test 4: Send email verification
    console.log('\n4. Testing Email Verification Request...');
    const emailVerifyResponse = await axios.post(
      `${API_URL}/auth/send-email-verification`,
      {},
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    console.log('✓ Email verification request successful');

    // Test 5: Update user phone number
    console.log('\n5. Testing Phone Number Update...');
    const updatePhoneResponse = await axios.patch(
      `${API_URL}/auth/update-phone`,
      { phone: '+1234567890' },
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    console.log('✓ Phone number update successful');

    // Test 6: Send phone verification
    console.log('\n6. Testing Phone Verification Request...');
    const phoneVerifyResponse = await axios.post(
      `${API_URL}/auth/send-phone-verification`,
      {},
      {
        headers: { Authorization: `Bearer ${authToken}` }
      }
    );
    console.log('✓ Phone verification request successful');

    // Test 6: Forgot password
    console.log('\n6. Testing Forgot Password...');
    const forgotPasswordResponse = await axios.post(
      `${API_URL}/auth/forgot-password`,
      { email: 'test@example.com' }
    );
    console.log('✓ Forgot password request successful');

    console.log('\n=== All tests passed successfully ===\n');
  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data || error.message);
  }
};

// Run tests
testAuth();