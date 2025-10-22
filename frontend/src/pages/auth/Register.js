import React from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Container,
  FormControl,
  FormLabel,
  Input,
  Button,
  Text,
  Link,
  Alert,
  AlertIcon,
  Select,
  FormErrorMessage,
  VStack,
  HStack,
  Card,
  CardBody,
  Heading
} from '@chakra-ui/react';
import { register, clearError } from '../../redux/slices/authSlice';

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.auth);

  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'student'
    },
    validationSchema: Yup.object({
      firstName: Yup.string()
        .required('First name is required'),
      lastName: Yup.string()
        .required('Last name is required'),
      email: Yup.string()
        .email('Invalid email address')
        .required('Email is required'),
      password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .required('Password is required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Confirm password is required'),
      role: Yup.string()
        .oneOf(['candidate', 'company'], 'Invalid role')
        .required('Role is required')
    }),
    onSubmit: async (values) => {
      const { confirmPassword, ...registerData } = values;
      const result = await dispatch(register(registerData));
      if (!result.error) {
        dispatch(clearError());
        // Redirect based on user role
        const dashboardPath = values.role === 'candidate' ? '/candidate/dashboard' : '/company/dashboard';
        navigate(dashboardPath);
      }
    }
  });

  return (
    <Container maxW="container.sm" py={8}>
      <VStack spacing={8}>
        <Card w="full">
          <CardBody>
            <VStack spacing={6}>
              <Heading as="h1" size="lg" textAlign="center">
                Create Account
              </Heading>

              {error && (
                <Alert status="error">
                  <AlertIcon />
                  {error}
                </Alert>
              )}

              <form onSubmit={formik.handleSubmit} style={{ width: '100%' }}>
                <VStack spacing={4}>
                  <HStack spacing={4} w="full">
                    <FormControl isInvalid={formik.touched.firstName && formik.errors.firstName}>
                      <FormLabel>First Name</FormLabel>
                      <Input
                        id="firstName"
                        name="firstName"
                        value={formik.values.firstName}
                        onChange={formik.handleChange}
                      />
                      <FormErrorMessage>{formik.errors.firstName}</FormErrorMessage>
                    </FormControl>

                    <FormControl isInvalid={formik.touched.lastName && formik.errors.lastName}>
                      <FormLabel>Last Name</FormLabel>
                      <Input
                        id="lastName"
                        name="lastName"
                        value={formik.values.lastName}
                        onChange={formik.handleChange}
                      />
                      <FormErrorMessage>{formik.errors.lastName}</FormErrorMessage>
                    </FormControl>
                  </HStack>

                  <FormControl isInvalid={formik.touched.email && formik.errors.email}>
                    <FormLabel>Email Address</FormLabel>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formik.values.email}
                      onChange={formik.handleChange}
                    />
                    <FormErrorMessage>{formik.errors.email}</FormErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={formik.touched.role && formik.errors.role}>
                    <FormLabel>Role</FormLabel>
                    <Select
                      id="role"
                      name="role"
                      value={formik.values.role}
                      onChange={formik.handleChange}
                    >
                      <option value="candidate">Student/Fresher</option>
                      <option value="company">Employer</option>
                    </Select>
                    <FormErrorMessage>{formik.errors.role}</FormErrorMessage>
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

                  <FormControl isInvalid={formik.touched.confirmPassword && formik.errors.confirmPassword}>
                    <FormLabel>Confirm Password</FormLabel>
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
                    mt={4}
                    isLoading={isLoading}
                    loadingText="Signing up..."
                  >
                    Sign Up
                  </Button>
                </VStack>
              </form>

              <Text textAlign="center">
                <Link as={RouterLink} to="/login" color="blue.500">
                  Already have an account? Sign In
                </Link>
              </Text>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default Register;