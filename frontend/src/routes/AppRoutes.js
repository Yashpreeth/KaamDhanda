import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, Spinner } from '@chakra-ui/react';
import { useSelector } from 'react-redux';
import ProtectedRoute from '../components/auth/ProtectedRoute';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import VerifyEmail from '../pages/auth/VerifyEmail';

// Dashboard Components
import CompanyDashboard from '../components/dashboard/CompanyDashboard';
import CandidateDashboard from '../components/dashboard/CandidateDashboard';

// Job Components
import JobSearch from '../components/job/JobSearch';
import JobDetails from '../components/job/JobDetails';

// Settings Components
import CompanySettings from '../components/settings/CompanySettings';
import CandidateSettings from '../components/settings/CandidateSettings';

// Profile Components
import CompanyProfile from '../components/profile/CompanyProfile';
import CandidateProfile from '../components/profile/CandidateProfile';

const AppRoutes = () => {
  const { user, loading } = useSelector((state) => state.auth);

  // Show a loading indicator while auth state is being determined
  if (loading) {
    return (
      <Box textAlign="center" py={10}>
        <Spinner size="xl" />
      </Box>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/jobs" element={<JobSearch />} />
      <Route path="/jobs/:id" element={<JobDetails />} />
      
      {/* Auth Routes */}
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/dashboard" replace /> : <Register />}
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Protected Routes - Candidate */}
      <Route
        path="/candidate/dashboard"
        element={
          <ProtectedRoute roles={['candidate']}>
            <CandidateDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/profile"
        element={
          <ProtectedRoute roles={['candidate']}>
            <CandidateProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/candidate/settings"
        element={
          <ProtectedRoute roles={['candidate']}>
            <CandidateSettings />
          </ProtectedRoute>
        }
      />

      {/* Protected Routes - Company */}
      <Route
        path="/company/dashboard"
        element={
          <ProtectedRoute roles={['company']}>
            <CompanyDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company/profile"
        element={
          <ProtectedRoute roles={['company']}>
            <CompanyProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/company/settings"
        element={
          <ProtectedRoute roles={['company']}>
            <CompanySettings />
          </ProtectedRoute>
        }
      />

      {/* Default Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            {user?.role === 'company' ? (
              <Navigate to="/company/dashboard" replace />
            ) : (
              <Navigate to="/candidate/dashboard" replace />
            )}
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/jobs" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;