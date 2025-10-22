import { useState, useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import { handleApiError } from '../utils/errorHandler';

export const useApiCall = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const execute = useCallback(async (apiCall, options = {}) => {
    const {
      successMessage,
      errorMessage,
      showSuccessToast = true,
      showErrorToast = true,
      onSuccess,
      onError
    } = options;

    setLoading(true);
    setError(null);

    try {
      const response = await apiCall();
      
      if (showSuccessToast && successMessage) {
        toast({
          title: successMessage,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
      }

      if (onSuccess) {
        onSuccess(response);
      }

      return response;
    } catch (err) {
      const errorMsg = handleApiError(err);
      setError(errorMsg);

      if (showErrorToast) {
        toast({
          title: errorMessage || 'Error',
          description: errorMsg,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }

      if (onError) {
        onError(err);
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    execute,
    clearError
  };
};

// Example usage:
/*
const MyComponent = () => {
  const { loading, error, execute } = useApiCall();

  const handleSubmit = async (data) => {
    try {
      await execute(
        () => api.post('/endpoint', data),
        {
          successMessage: 'Successfully created!',
          errorMessage: 'Failed to create',
          onSuccess: (response) => {
            // Handle success
          },
          onError: (error) => {
            // Handle error
          }
        }
      );
    } catch (error) {
      // Handle error
    }
  };

  return (
    <div>
      {loading && <LoadingSpinner />}
      {error && <ErrorAlert message={error} />}
      <button onClick={handleSubmit}>Submit</button>
    </div>
  );
};
*/