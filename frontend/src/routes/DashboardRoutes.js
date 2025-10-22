import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Components
import CompanyDashboard from '../components/dashboard/CompanyDashboard';
import CandidateDashboard from '../components/dashboard/CandidateDashboard';
import PrivateRoute from './PrivateRoute';

// Auth selectors
import { selectCurrentUser, selectIsAuthenticated } from '../store/slices/authSlice';

const DashboardRoutes = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  const userType = currentUser?.type;

  return (
    <Routes>
      {/* Company Routes */}
      <Route
        path="/company/*"
        element={
          <PrivateRoute
            isAuthenticated={isAuthenticated}
            userType="company"
            redirectTo="/login"
          >
            <Routes>
              <Route index element={<CompanyDashboard />} />
              <Route path="jobs/*" element={<CompanyJobsRoutes />} />
              <Route path="applications/*" element={<CompanyApplicationsRoutes />} />
              <Route path="profile/*" element={<CompanyProfileRoutes />} />
              <Route path="settings/*" element={<CompanySettingsRoutes />} />
              <Route path="analytics/*" element={<CompanyAnalyticsRoutes />} />
            </Routes>
          </PrivateRoute>
        }
      />

      {/* Candidate Routes */}
      <Route
        path="/candidate/*"
        element={
          <PrivateRoute
            isAuthenticated={isAuthenticated}
            userType="candidate"
            redirectTo="/login"
          >
            <Routes>
              <Route index element={<CandidateDashboard />} />
              <Route path="applications/*" element={<CandidateApplicationsRoutes />} />
              <Route path="saved-jobs/*" element={<SavedJobsRoutes />} />
              <Route path="profile/*" element={<CandidateProfileRoutes />} />
              <Route path="settings/*" element={<CandidateSettingsRoutes />} />
            </Routes>
          </PrivateRoute>
        }
      />

      {/* Default Route - Redirect based on user type */}
      <Route
        path="/dashboard"
        element={
          isAuthenticated ? (
            <Navigate
              to={userType === 'company' ? '/company' : '/candidate'}
              replace
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
};

// Placeholder components for sub-routes
const CompanyJobsRoutes = () => <div>Company Jobs Routes</div>;
const CompanyApplicationsRoutes = () => <div>Company Applications Routes</div>;
const CompanyProfileRoutes = () => <div>Company Profile Routes</div>;
const CompanySettingsRoutes = () => <div>Company Settings Routes</div>;
const CompanyAnalyticsRoutes = () => <div>Company Analytics Routes</div>;

const CandidateApplicationsRoutes = () => <div>Candidate Applications Routes</div>;
const SavedJobsRoutes = () => <div>Saved Jobs Routes</div>;
const CandidateProfileRoutes = () => <div>Candidate Profile Routes</div>;
const CandidateSettingsRoutes = () => <div>Candidate Settings Routes</div>;

export default DashboardRoutes;