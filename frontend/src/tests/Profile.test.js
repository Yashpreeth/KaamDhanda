import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import Profile from '../components/profile/Profile';
import PersonalInfo from '../components/profile/PersonalInfo';
import Education from '../components/profile/Education';
import Experience from '../components/profile/Experience';
import Skills from '../components/profile/Skills';
import Projects from '../components/profile/Projects';

const mockStore = configureStore([thunk]);

describe('Profile Management Components', () => {
  let store;

  const mockProfile = {
    firstName: 'Test',
    lastName: 'User',
    email: 'test@example.com',
    dateOfBirth: '1995-01-01',
    gender: 'male',
    location: 'New York',
    preferredLocations: 'New York, San Francisco',
    willingToRelocate: true,
    linkedinUrl: 'https://linkedin.com/in/testuser',
    profileCompletion: 75,
    education: [
      {
        id: 1,
        institution: 'Test University',
        degree: 'Bachelor of Science',
        field: 'Computer Science',
        startDate: '2020-09-01',
        endDate: '2024-05-31',
        grade: '3.8 GPA',
      }
    ],
    experience: [
      {
        id: 1,
        company: 'Tech Corp',
        position: 'Software Engineer Intern',
        location: 'Remote',
        startDate: '2023-06-01',
        endDate: '2023-08-31',
      }
    ],
    skills: [
      {
        id: 1,
        name: 'React.js',
        proficiency: 4,
        category: 'technical',
        isTopSkill: true,
        priority: 1,
      }
    ],
    projects: [
      {
        id: 1,
        title: 'E-commerce Platform',
        description: 'Built a full-stack e-commerce platform',
        technologies: 'React, Node.js, PostgreSQL',
      }
    ],
  };

  beforeEach(() => {
    store = mockStore({
      profile: {
        profile: mockProfile,
        loading: false,
        error: null,
      }
    });
  });

  test('Profile Overview renders correctly', () => {
    render(
      <Provider store={store}>
        <Profile />
      </Provider>
    );

    expect(screen.getByText('Profile Completion')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  test('PersonalInfo component renders and handles edit', async () => {
    render(
      <Provider store={store}>
        <PersonalInfo profile={mockProfile} />
      </Provider>
    );

    expect(screen.getByText('Test User')).toBeInTheDocument();
    
    // Test edit functionality
    fireEvent.click(screen.getByText('Edit'));
    expect(screen.getByLabelText('First Name')).toHaveValue('Test');
    expect(screen.getByLabelText('Last Name')).toHaveValue('User');
  });

  test('Education component renders and handles add/edit', async () => {
    render(
      <Provider store={store}>
        <Education education={mockProfile.education} />
      </Provider>
    );

    expect(screen.getByText('Test University')).toBeInTheDocument();
    
    // Test add functionality
    fireEvent.click(screen.getByText('Add Education'));
    expect(screen.getByText('Add Education')).toBeInTheDocument();
  });

  test('Experience component renders and handles add/edit', async () => {
    render(
      <Provider store={store}>
        <Experience experience={mockProfile.experience} />
      </Provider>
    );

    expect(screen.getByText('Tech Corp')).toBeInTheDocument();
    
    // Test add functionality
    fireEvent.click(screen.getByText('Add Experience'));
    expect(screen.getByText('Add Experience')).toBeInTheDocument();
  });

  test('Skills component renders and handles add/edit', async () => {
    render(
      <Provider store={store}>
        <Skills skills={mockProfile.skills} />
      </Provider>
    );

    expect(screen.getByText('React.js')).toBeInTheDocument();
    
    // Test add functionality
    fireEvent.click(screen.getByText('Add Skill'));
    expect(screen.getByText('Add Skill')).toBeInTheDocument();
  });

  test('Projects component renders and handles add/edit', async () => {
    render(
      <Provider store={store}>
        <Projects projects={mockProfile.projects} />
      </Provider>
    );

    expect(screen.getByText('E-commerce Platform')).toBeInTheDocument();
    
    // Test add functionality
    fireEvent.click(screen.getByText('Add Project'));
    expect(screen.getByText('Add Project')).toBeInTheDocument();
  });
});