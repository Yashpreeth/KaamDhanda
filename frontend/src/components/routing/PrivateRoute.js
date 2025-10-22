import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const PrivateRoute = ({ children, roles }) => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  if (!isAuthenticated || !user) {
    // Not logged in so redirect to login page
    return <Navigate to="/login" />;
  }

  if (roles && !roles.includes(user.role)) {
    // Role not authorized so redirect to home page
    return <Navigate to="/" />;
  }

  // If children is a function, pass the user
  if (typeof children === 'function') {
    return children({ user });
  }

  // Authorized so return child components
  return children;
};

export default PrivateRoute;