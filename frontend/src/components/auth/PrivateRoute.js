import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsAuthenticated } from '../store/slices/authSlice';

const PrivateRoute = ({ children, userType, redirectTo = '/login' }) => {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Check if user type matches the required type
  if (userType && currentUser?.type !== userType) {
    // Redirect to appropriate dashboard based on user type
    const dashboardPath = currentUser?.type === 'company' ? '/company' : '/candidate';
    return <Navigate to={dashboardPath} replace />;
  }

  return children;
};

export default PrivateRoute;