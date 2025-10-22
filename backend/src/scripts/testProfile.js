import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_URL = process.env.BACKEND_URL || 'http://localhost:5000/api';
let token = '';
let userId = '';

// Test user credentials
const testUser = {
  email: 'test@example.com',
  password: 'Test123!@#',
  firstName: 'Test',
  lastName: 'User',
  role: 'student',
  phone: '+1234567890'
};

const testEducation = {
  institutionName: 'Test University',
  degree: 'Bachelor of Science',
  fieldOfStudy: 'Computer Science',
  startDate: '2020-09-01',
  endDate: '2024-05-31',
  cgpa: 3.8,
  isCurrentlyEnrolled: false,
  achievements: ['Programming Club Lead', 'Hackathon Winner'],
  relevantCoursework: ['Data Structures', 'Algorithms', 'Software Engineering'],
  projects: ['Course Registration System', 'Library Management System']
};

const testExperience = {
  companyName: 'Tech Corp',
  jobTitle: 'Software Engineer Intern',
  employmentType: 'Internship',
  location: 'Remote',
  startDate: '2023-06-01',
  endDate: '2023-08-31',
  isCurrentlyWorking: false,
  description: 'Worked on full-stack development',
  technologies: ['React', 'Node.js', 'PostgreSQL'],
  skills: ['Full-stack Development', 'API Design', 'Database Management'],
  achievements: ['Improved application performance by 30%', 'Implemented CI/CD pipeline'],
  department: 'Engineering',
  visibility: 'public'
};

const testSkill = {
  name: 'React.js',
  proficiency: 'Advanced',
  category: 'Frontend Development',
  yearsOfExperience: 2.5,
  lastUsed: '2025-10-20',
  certifications: ['Meta React Developer Certificate']
};

const testProject = {
  title: 'E-commerce Platform',
  description: 'Built a full-stack e-commerce platform with modern technologies',
  projectType: 'Personal',
  technologies: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
  startDate: '2023-01-01',
  endDate: '2023-03-31',
  status: 'Completed',
  role: 'Full Stack Developer',
  projectUrl: 'https://project.com',
  githubUrl: 'https://github.com/user/project',
  teamSize: 1,
  mediaUrls: ['https://project.com/demo.gif'],
  impactMetrics: {
    'Monthly Active Users': '1000+',
    'Transaction Volume': '$50,000+',
    'Performance Improvement': '40%'
  },
  visibility: true,
  isHighlight: true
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

// Test authentication
const testAuth = async () => {
  try {
    console.log('\nTesting Authentication...');
    console.log('Registration URL:', `${API_URL}/auth/register`);
    console.log('Registration payload:', JSON.stringify(testUser, null, 2));

    // Try to delete existing user first (in case test was run before)
    try {
      const loginRes = await axios.post(`${API_URL}/auth/login`, {
        email: testUser.email,
        password: testUser.password
      });
      console.log('Found existing test user, attempting to clean up...');
      
      // Delete the existing user's profile and account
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
    console.log('\nAttempting to register new user...');
    const registerRes = await axios.post(`${API_URL}/auth/register`, testUser);
    console.log('Registration successful:', registerRes.data);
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

// Test profile management
const testProfile = async () => {
  try {
    const config = {
      headers: { Authorization: `Bearer ${token}` }
    };

    // Update profile
    const profileData = {
      firstName: 'Updated',
      lastName: 'User',
      dateOfBirth: '1995-01-01',
      gender: 'male',
      location: 'New York',
      preferredLocations: 'New York, San Francisco',
      willingToRelocate: true,
      linkedinUrl: 'https://linkedin.com/in/testuser'
    };

    await axios.put(`${API_URL}/profile/me`, profileData, config);
    logResult('Update Profile', true);

    // Add education
    const educationRes = await axios.post(`${API_URL}/profile/education`, testEducation, config);
    const educationId = educationRes.data.id;
    logResult('Add Education', true);

    // Update education
    await axios.put(`${API_URL}/profile/education/${educationId}`, {
      ...testEducation,
      grade: '3.9 GPA'
    }, config);
    logResult('Update Education', true);

    // Add experience
    const experienceRes = await axios.post(`${API_URL}/profile/experience`, testExperience, config);
    const experienceId = experienceRes.data.id;
    logResult('Add Experience', true);

    // Update experience
    await axios.put(`${API_URL}/profile/experience/${experienceId}`, {
      ...testExperience,
      position: 'Senior Software Engineer Intern'
    }, config);
    logResult('Update Experience', true);

    // Add skill
    const skillRes = await axios.post(`${API_URL}/profile/skills`, testSkill, config);
    const skillId = skillRes.data.id;
    logResult('Add Skill', true);

    // Update skill
    await axios.put(`${API_URL}/profile/skills/${skillId}`, {
      ...testSkill,
      proficiency: 5
    }, config);
    logResult('Update Skill', true);

    // Add project
    const projectRes = await axios.post(`${API_URL}/profile/projects`, testProject, config);
    const projectId = projectRes.data.id;
    logResult('Add Project', true);

    // Update project
    await axios.put(`${API_URL}/profile/projects/${projectId}`, {
      ...testProject,
      title: 'Advanced E-commerce Platform'
    }, config);
    logResult('Update Project', true);

    // Get full profile
    const profile = await axios.get(`${API_URL}/profile/me`, config);
    logResult('Get Full Profile', true);
    console.log('\nProfile Data:'.cyan);
    console.log(JSON.stringify(profile.data, null, 2));

    // Test deletions
    await axios.delete(`${API_URL}/profile/education/${educationId}`, config);
    logResult('Delete Education', true);

    await axios.delete(`${API_URL}/profile/experience/${experienceId}`, config);
    logResult('Delete Experience', true);

    await axios.delete(`${API_URL}/profile/skills/${skillId}`, config);
    logResult('Delete Skill', true);

    await axios.delete(`${API_URL}/profile/projects/${projectId}`, config);
    logResult('Delete Project', true);

  } catch (error) {
    logResult('Profile Management', false, error);
  }
};

// Run all tests
const runTests = async () => {
  console.log('\nStarting Profile Management Tests...\n'.cyan);
  
  try {
    await testAuth();
    await testProfile();
    
    console.log('\nAll tests completed.\n'.cyan);
  } catch (error) {
    console.error('\nTest suite failed:'.red, error);
  }
};

runTests();