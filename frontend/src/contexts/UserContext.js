import React, { createContext, useContext, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProfile } from '../redux/slices';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !user) {
      dispatch(getProfile());
    }
  }, [dispatch, user]);

  const value = {
    user,
    isAuthenticated,
    loading,
    isCandidate: user?.role === 'candidate',
    isCompany: user?.role === 'company',
    isAdmin: user?.role === 'admin'
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// Example usage:
/*
const MyComponent = () => {
  const { user, isCandidate, isCompany } = useUser();

  return (
    <div>
      {isCandidate && <CandidateView />}
      {isCompany && <CompanyView />}
    </div>
  );
};
*/