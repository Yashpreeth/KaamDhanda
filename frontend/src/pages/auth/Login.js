import React from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Container,
  Input,
  Button,
  Text,
  Link,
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
import { login, clearError } from '../../redux/slices/authSlice';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: ''
    },
    validationSchema: Yup.object({
      email: Yup.string()
        .email('Invalid email address')
        .required('Email is required'),
      password: Yup.string()
        .required('Password is required')
    }),
    onSubmit: async (values) => {
      const result = await dispatch(login(values));
      if (!result.error) {
        dispatch(clearError());
        navigate('/dashboard');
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
                Sign In
              </Heading>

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

                  <FormControl isInvalid={formik.touched.password && formik.errors.password}>
                    <FormLabel>Password</FormLabel>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                    />
                    <FormErrorMessage>{formik.errors.password}</FormErrorMessage>
                  </FormControl>

                  <Button
                    type="submit"
                    colorScheme="blue"
                    width="full"
                    isLoading={isLoading}
                    loadingText="Signing in..."
                  >
                    Sign In
                  </Button>
                </VStack>
              </form>

              <VStack spacing={2}>
                <Link as={RouterLink} to="/forgot-password" color="blue.500">
                  Forgot password?
                </Link>
                <Link as={RouterLink} to="/register" color="blue.500">
                  Don't have an account? Sign Up
                </Link>
              </VStack>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default Login;