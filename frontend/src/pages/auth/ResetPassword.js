import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import {
  Container,
  Box,
  Input,
  Button,
  Text,
  Alert,
  AlertIcon,
  VStack,
  Card,
  CardBody,
  Heading,
  FormControl,
  FormLabel,
  FormErrorMessage,
} from '@chakra-ui/react';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      password: '',
      confirmPassword: ''
    },
    validationSchema: Yup.object({
      password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Confirm password is required')
    }),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        setError(null);
        
        await axios.post(
          `${process.env.REACT_APP_API_URL}/api/auth/reset-password/${token}`,
          { password: values.password }
        );
        
        // Redirect to login with success message
        navigate('/login', { 
          state: { message: 'Password reset successful. Please login with your new password.' }
        });
      } catch (error) {
        setError(error.response?.data?.error || 'Something went wrong');
      } finally {
        setIsLoading(false);
      }
    }
  });

  return (
    <Container maxW="container.sm" py={8}>
      <VStack spacing={8} align="stretch">
        <Card>
          <CardBody>
            <VStack spacing={6}>
              <Heading as="h1" size="lg" textAlign="center">
                Reset Password
              </Heading>

              {error && (
                <Alert status="error">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              <form onSubmit={formik.handleSubmit} style={{ width: '100%' }}>
                <VStack spacing={4}>
                  <FormControl isInvalid={formik.touched.password && formik.errors.password}>
                    <FormLabel>New Password</FormLabel>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                    />
                    <FormErrorMessage>{formik.errors.password}</FormErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={formik.touched.confirmPassword && formik.errors.confirmPassword}>
                    <FormLabel>Confirm New Password</FormLabel>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      value={formik.values.confirmPassword}
                      onChange={formik.handleChange}
                    />
                    <FormErrorMessage>{formik.errors.confirmPassword}</FormErrorMessage>
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="blue"
                    width="full"
                    isLoading={isLoading}
                    loadingText="Resetting..."
                  >
                    Reset Password
                  </Button>
                </VStack>
              </form>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default ResetPassword;