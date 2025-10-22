import React, { useState } from 'react';
import {
  Box,
  VStack,
  FormControl,
  FormLabel,
  Textarea,
  Button,
  Alert,
  AlertIcon,
  useToast
} from '@chakra-ui/react';
import { useApiMutation } from '../hooks/useApi';
import { appealsAPI } from '../services/api';

const AppealForm = ({ reviewId, onSuccess }) => {
  const [formData, setFormData] = useState({
    reason: '',
    additionalInfo: ''
  });

  const toast = useToast();

  const { execute: submitAppeal, loading, error } = useApiMutation(
    (data) => appealsAPI.createAppeal({ ...data, reviewId }),
    {
      onSuccess: () => {
        toast({
          title: 'Appeal submitted',
          description: 'Your appeal has been submitted for review',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        if (onSuccess) onSuccess();
      },
      errorMessage: 'Failed to submit appeal'
    }
  );

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitAppeal(formData);
  };

  return (
    <Box as="form" onSubmit={handleSubmit}>
      <VStack spacing={4} align="stretch">
        {error && (
          <Alert status="error">
            <AlertIcon />
            {error.message}
          </Alert>
        )}

        <FormControl isRequired>
          <FormLabel>Reason for Appeal</FormLabel>
          <Textarea
            value={formData.reason}
            onChange={handleChange('reason')}
            placeholder="Explain why this review should be removed or modified"
            minHeight="150px"
          />
        </FormControl>

        <FormControl>
          <FormLabel>Additional Information</FormLabel>
          <Textarea
            value={formData.additionalInfo}
            onChange={handleChange('additionalInfo')}
            placeholder="Provide any additional context or evidence to support your appeal"
            minHeight="100px"
          />
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          isLoading={loading}
          loadingText="Submitting..."
        >
          Submit Appeal
        </Button>
      </VStack>
    </Box>
  );
};

export default AppealForm;