import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Container,
  Box,
  Text,
  Spinner,
  Alert,
  AlertIcon,
  Button,
  VStack,
  Card,
  CardBody,
  Heading,
  Center
} from '@chakra-ui/react';

const VerifyEmail = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/verify-email/${token}`);
        setIsVerified(true);
      } catch (error) {
        setError(error.response?.data?.error || 'Verification failed');
      } finally {
        setIsLoading(false);
      }
    };

    verifyEmail();
  }, [token]);

  if (isLoading) {
    return (
      <Container maxW="container.sm" py={8}>
        <Center>
          <VStack spacing={4}>
            <Spinner size="xl" />
            <Text fontSize="xl">Verifying your email...</Text>
          </VStack>
        </Center>
      </Container>
    );
  }

  return (
    <Container maxW="container.sm" py={8}>
      <VStack spacing={8} align="stretch">
        <Card>
          <CardBody>
            <VStack spacing={6}>
              {isVerified ? (
                <>
                  <Alert status="success">
                    <AlertIcon />
                    Your email has been verified successfully!
                  </Alert>
                  <Text textAlign="center">
                    You can now access all features of your account.
                  </Text>
                </>
              ) : (
                <>
                  <Alert status="error">
                    <AlertIcon />
                    {error}
                  </Alert>
                  <Text textAlign="center">
                    The verification link may have expired or is invalid.
                  </Text>
                </>
              )}

              <Button
                colorScheme="blue"
                width="full"
                onClick={() => navigate('/dashboard')}
              >
                Go to Dashboard
              </Button>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
};

export default VerifyEmail;