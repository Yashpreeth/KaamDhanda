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
  Divider,
  HStack,
  useToast,
  InputGroup,
  InputRightElement,
  IconButton,
  Select,
  Checkbox,
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';
import { useForm } from 'react-hook-form';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useApiMutation } from '../hooks/useApi';
import { authAPI } from '../services/api';

const RegisterForm = () => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm();

  const password = watch('password', '');

  const { execute: registerUser, loading } = useApiMutation(
    (data) => authAPI.register(data),
    {
      onSuccess: () => {
        toast({
          title: 'Registration successful',
          description: 'Please check your email to verify your account',
          status: 'success',
          duration: 5000,
          isClosable: true
        });
        navigate('/login');
      },
      onError: (error) => {
        toast({
          title: 'Registration failed',
          description: error.message || 'Please try again',
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const onSubmit = async (data) => {
    await registerUser(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={4} align="stretch">
        <Text fontSize="2xl" fontWeight="bold" textAlign="center">
          Create an Account
        </Text>

        <HStack spacing={4}>
          <FormControl isInvalid={errors.firstName}>
            <FormLabel>First Name</FormLabel>
            <Input
              {...register('firstName', {
                required: 'First name is required',
                minLength: { value: 2, message: 'Minimum 2 characters' }
              })}
            />
            <FormErrorMessage>{errors.firstName?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.lastName}>
            <FormLabel>Last Name</FormLabel>
            <Input
              {...register('lastName', {
                required: 'Last name is required',
                minLength: { value: 2, message: 'Minimum 2 characters' }
              })}
            />
            <FormErrorMessage>{errors.lastName?.message}</FormErrorMessage>
          </FormControl>
        </HStack>

        <FormControl isInvalid={errors.email}>
          <FormLabel>Email</FormLabel>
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

        <FormControl isInvalid={errors.password}>
          <FormLabel>Password</FormLabel>
          <InputGroup>
            <Input
              type={showPassword ? 'text' : 'password'}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters'
                },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                  message: 'Password must contain uppercase, lowercase, number and special character'
                }
              })}
            />
            <InputRightElement>
              <IconButton
                icon={showPassword ? <ViewOffIcon /> : <ViewIcon />}
                variant="ghost"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              />
            </InputRightElement>
          </InputGroup>
          <FormErrorMessage>{errors.password?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.confirmPassword}>
          <FormLabel>Confirm Password</FormLabel>
          <InputGroup>
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: value =>
                  value === password || 'Passwords do not match'
              })}
            />
            <InputRightElement>
              <IconButton
                icon={showConfirmPassword ? <ViewOffIcon /> : <ViewIcon />}
                variant="ghost"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              />
            </InputRightElement>
          </InputGroup>
          <FormErrorMessage>{errors.confirmPassword?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.userType}>
          <FormLabel>I am a</FormLabel>
          <Select
            {...register('userType', {
              required: 'Please select user type'
            })}
          >
            <option value="">Select user type</option>
            <option value="jobSeeker">Job Seeker</option>
            <option value="employer">Employer</option>
          </Select>
          <FormErrorMessage>{errors.userType?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.terms}>
          <Checkbox
            {...register('terms', {
              required: 'You must accept the terms and conditions'
            })}
          >
            I agree to the{' '}
            <Link as={RouterLink} to="/terms" color="blue.500">
              Terms of Service
            </Link>
            {' '}and{' '}
            <Link as={RouterLink} to="/privacy" color="blue.500">
              Privacy Policy
            </Link>
          </Checkbox>
          <FormErrorMessage>{errors.terms?.message}</FormErrorMessage>
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting || loading}
          loadingText="Creating account..."
        >
          Create Account
        </Button>

        <HStack spacing={2} justify="center">
          <Text fontSize="sm">Already have an account?</Text>
          <Link
            as={RouterLink}
            to="/login"
            color="blue.500"
            fontSize="sm"
            fontWeight="semibold"
          >
            Log In
          </Link>
        </HStack>

        <Divider my={4} />

        <VStack spacing={3}>
          <Button
            width="full"
            variant="outline"
            leftIcon={<GoogleIcon />}
            onClick={() => window.location.href = '/api/auth/google'}
          >
            Continue with Google
          </Button>
          <Button
            width="full"
            variant="outline"
            leftIcon={<LinkedInIcon />}
            onClick={() => window.location.href = '/api/auth/linkedin'}
          >
            Continue with LinkedIn
          </Button>
        </VStack>
      </VStack>
    </form>
  );
};

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path
      fill="currentColor"
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5.64 13.85c-.77 1.76-2.37 2.98-4.24 3.14-1.82.15-3.68-.39-5-1.5-.65-.54-1.18-1.21-1.56-1.96-.38-.75-.59-1.58-.61-2.42-.03-1.25.33-2.48 1.02-3.52.69-1.05 1.69-1.83 2.84-2.23 1.68-.58 3.6-.35 5.09.62.53.35 1 .81 1.39 1.33l-1.93 1.86c-.54-.61-1.29-.99-2.07-1.08-1.05-.12-2.12.29-2.79 1.08-.67.79-.93 1.86-.69 2.86.23.99.93 1.82 1.85 2.21.93.39 2 .33 2.88-.16.66-.37 1.13-1.01 1.31-1.75h-2.77v-2.37h5.09c.06.36.09.71.09 1.07.02.82-.14 1.64-.48 2.39l-.12.21z"
    />
  </svg>
);

const LinkedInIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24">
    <path
      fill="currentColor"
      d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"
    />
  </svg>
);

export default RegisterForm;