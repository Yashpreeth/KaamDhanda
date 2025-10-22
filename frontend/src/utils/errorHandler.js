import { clearError } from '../redux/slices/authSlice';
import store from '../redux/store';

export const handleApiError = (error) => {
  let errorMessage = 'An unexpected error occurred';
  
  if (error.response) {
    // Server responded with error
    if (error.response.data && error.response.data.error) {
      errorMessage = error.response.data.error;
    } else if (Array.isArray(error.response.data.errors)) {
      errorMessage = error.response.data.errors[0].msg;
    }
    
    // Handle specific status codes
    switch (error.response.status) {
      case 400:
        // Bad request - show validation errors
        break;
      case 401:
        // Unauthorized - clear auth state and redirect to login
        store.dispatch(clearError());
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        break;
      case 403:
        // Forbidden - show permission denied message
        errorMessage = 'You do not have permission to perform this action';
        break;
      case 404:
        // Not found
        errorMessage = 'The requested resource was not found';
        break;
      case 429:
        // Too many requests
        errorMessage = 'Too many requests. Please try again later';
        break;
      case 500:
        // Server error
        errorMessage = 'Internal server error. Please try again later';
        break;
      default:
        break;
    }
  } else if (error.request) {
    // Request was made but no response received
    errorMessage = 'Unable to reach the server. Please check your internet connection';
  }

  return errorMessage;
};

export const formatValidationErrors = (errors) => {
  if (!Array.isArray(errors)) return null;
  return errors.reduce((acc, error) => {
    acc[error.param] = error.msg;
    return acc;
  }, {});
};