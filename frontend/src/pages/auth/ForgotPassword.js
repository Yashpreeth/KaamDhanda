import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { Link as RouterLink } from 'react-router-dom';
import {
  Container,
  Box,
  Input,
  Button,
  Text,
  Link,
  Alert,
  AlertIcon,
  Spinner,
  Card,
  CardBody,
  VStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Heading,
} from '@chakra-ui/react';

const ForgotPassword = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: ''
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email('Invalid email address')
        .required('Email is required')
    }),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        setError(null);
        
        await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/forgot-password`, values);
        setIsSubmitted(true);
      } catch (error) {
        setError(error.response?.data?.error || 'Something went wrong');
      } finally {
        setIsLoading(false);
      }
    }
  });

  if (isSubmitted) {
    return (
      <Container maxW="container.sm" py={8}>
        <VStack spacing={8} align="stretch">
          <Card>
            <CardBody>
              <VStack spacing={6}>
                <Heading as="h1" size="lg" textAlign="center">
                  Check Your Email
                </Heading>
                <Text textAlign="center">
                  If an account exists for {formik.values.email}, you will receive password reset instructions.
                </Text>
                <Box textAlign="center">
                  <Link as={RouterLink} to="/login" color="blue.500">
                    Return to Login
                  </Link>
                </Box>
              </VStack>
            </CardBody>
          </Card>
        </VStack>
      </Container>
    );
  }

  return (
    <Container maxW="container.sm" py={8}>
      <VStack spacing={8} align="stretch">
        <Card>
          <CardBody>
            <VStack spacing={6}>
              <Heading as="h1" size="lg" textAlign="center">
                Forgot Password
              </Heading>
              
              <Text textAlign="center">
                Enter your email address and we'll send you instructions to reset your password.
              </Text>

              {error && (
                <Alert status="error">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              <form onSubmit={formik.handleSubmit} style={{ width: '100%' }}>
                <VStack spacing={4}>
                  <FormControl isInvalid={formik.touched.email && formik.errors.email}>
                    <FormLabel>Email Address</FormLabel>
                    <Input
                      id="email"
                      name="email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                    />
                    <FormErrorMessage>{formik.errors.email}</FormErrorMessage>
                  </FormControl>
                  
                  <Button
                    type="submit"
                    colorScheme="blue"
                    width="full"
                    isLoading={isLoading}
                    loadingText="Sending..."
                  >
                    Send Reset Link
                  </Button>
                </VStack>
              </form>

              <Text textAlign="center">
                <Link as={RouterLink} to="/login" color="blue.500">
                  Remember your password? Sign In
                </Link>
              </Text>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default ForgotPassword;