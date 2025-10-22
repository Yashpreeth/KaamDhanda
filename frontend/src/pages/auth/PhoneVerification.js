import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Paper,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import { getCurrentUser } from '../../features/auth/authSlice';

const steps = ['Enter Phone Number', 'Verify OTP'];

const PhoneVerification = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const phoneFormik = useFormik({
    initialValues: {
      phone: user?.phone || ''
    },
    validationSchema: Yup.object({
      phone: Yup.string()
        .matches(/^\+[1-9]\d{1,14}$/, 'Please enter a valid phone number with country code')
        .required('Phone number is required')
    }),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        setError(null);

        await axios.post(
          `${process.env.REACT_APP_API_URL}/api/auth/send-phone-verification`,
          values,
          {
            headers: { Authorization: `Bearer ${user.token}` }
          }
        );

        setActiveStep(1);
      } catch (error) {
        setError(error.response?.data?.error || 'Failed to send verification code');
      } finally {
        setIsLoading(false);
      }
    }
  });

  const otpFormik = useFormik({
    initialValues: {
      otp: ''
    },
    validationSchema: Yup.object({
      otp: Yup.string()
        .matches(/^\d{6}$/, 'Please enter a valid 6-digit code')
        .required('Verification code is required')
    }),
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        setError(null);

        await axios.post(
          `${process.env.REACT_APP_API_URL}/api/auth/verify-phone`,
          values,
          {
            headers: { Authorization: `Bearer ${user.token}` }
          }
        );

        // Update user data in Redux store
        await dispatch(getCurrentUser());
      } catch (error) {
        setError(error.response?.data?.error || 'Invalid verification code');
      } finally {
        setIsLoading(false);
      }
    }
  });

  const handleResendOTP = async () => {
    try {
      setIsLoading(true);
      setError(null);

      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/auth/send-phone-verification`,
        { phone: phoneFormik.values.phone },
        {
          headers: { Authorization: `Bearer ${user.token}` }
        }
      );
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to resend verification code');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
          <Typography component="h1" variant="h5" align="center" gutterBottom>
            Phone Verification
          </Typography>

          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {activeStep === 0 ? (
            <form onSubmit={phoneFormik.handleSubmit}>
              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone Number"
                placeholder="+1234567890"
                value={phoneFormik.values.phone}
                onChange={phoneFormik.handleChange}
                error={phoneFormik.touched.phone && Boolean(phoneFormik.errors.phone)}
                helperText={
                  (phoneFormik.touched.phone && phoneFormik.errors.phone) ||
                  'Enter phone number with country code (e.g., +1234567890)'
                }
                margin="normal"
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={isLoading}
              >
                {isLoading ? <CircularProgress size={24} /> : 'Send Verification Code'}
              </Button>
            </form>
          ) : (
            <form onSubmit={otpFormik.handleSubmit}>
              <TextField
                fullWidth
                id="otp"
                name="otp"
                label="Verification Code"
                value={otpFormik.values.otp}
                onChange={otpFormik.handleChange}
                error={otpFormik.touched.otp && Boolean(otpFormik.errors.otp)}
                helperText={otpFormik.touched.otp && otpFormik.errors.otp}
                margin="normal"
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                disabled={isLoading}
              >
                {isLoading ? <CircularProgress size={24} /> : 'Verify Code'}
              </Button>

              <Button
                fullWidth
                variant="text"
                onClick={handleResendOTP}
                disabled={isLoading}
              >
                Resend Code
              </Button>

              <Button
                fullWidth
                variant="text"
                onClick={() => setActiveStep(0)}
                sx={{ mt: 1 }}
              >
                Change Phone Number
              </Button>
            </form>
          )}
        </Paper>
      </Box>
    </Container>
  );
};

export default PhoneVerification;