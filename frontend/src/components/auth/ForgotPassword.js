import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Button,
  Text,
  Link,
  useToast,
  Alert,
  AlertIcon,
  Box
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';
import { useApiMutation } from '../hooks/useApi';
import { authAPI } from '../services/api';

const ForgotPassword = () => {
  const [isEmailSent, setIsEmailSent] = React.useState(false);
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm();

  const { execute: sendResetEmail, loading } = useApiMutation(
    (data) => authAPI.forgotPassword(data),
    {
      onSuccess: () => {
        setIsEmailSent(true);
        toast({
          title: 'Reset email sent',
          description: 'Please check your email for password reset instructions',
          status: 'success',
          duration: 5000,
          isClosable: true
        });
      },
      onError: (error) => {
        toast({
          title: 'Failed to send reset email',
          description: error.message || 'Please try again',
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const onSubmit = async (data) => {
    await sendResetEmail(data);
  };

  if (isEmailSent) {
    return (
      <Box textAlign="center" py={10} px={6}>
        <Alert
          status="success"
          variant="subtle"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          textAlign="center"
          height="200px"
          borderRadius="lg"
        >
          <AlertIcon boxSize="40px" mr={0} />
          <Text mt={4} mb={1} fontSize="lg">
            Reset Instructions Sent!
          </Text>
          <Text mb={4} color="gray.600">
            We've sent password reset instructions to your email.
            Please check your inbox and spam folder.
          </Text>
          <Button as={RouterLink} to="/login" colorScheme="blue" size="sm">
            Return to Login
          </Button>
        </Alert>
      </Box>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={6} align="stretch">
        <Text fontSize="2xl" fontWeight="bold" textAlign="center">
          Forgot Password
        </Text>
        
        <Text color="gray.600" textAlign="center">
          Enter your email address and we'll send you instructions to reset your password.
        </Text>

        <FormControl isInvalid={errors.email}>
          <FormLabel>Email Address</FormLabel>
          <Input
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })}
          />
          <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting || loading}
          loadingText="Sending..."
        >
          Send Reset Instructions
        </Button>

        <Link
          as={RouterLink}
          to="/login"
          color="blue.500"
          fontSize="sm"
          textAlign="center"
        >
          Return to Login
        </Link>
      </VStack>
    </form>
  );
};

export default ForgotPassword;