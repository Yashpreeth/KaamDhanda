import React, { useState } from 'react';
import {
  Box,
  VStack,
  Heading,
  Text,
  Input,
  Button,
  Image,
  HStack,
  PinInput,
  PinInputField,
  useToast,
  useColorModeValue,
} from '@chakra-ui/react';
import { useDispatch } from 'react-redux';
import axios from 'axios';

const TwoFactorAuth = () => {
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const dispatch = useDispatch();

  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const setup2FA = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post('/api/auth/2fa/setup');
      setQrCode(response.data.qrCode);
      setSecret(response.data.secret);
    } catch (error) {
      toast({
        title: 'Error setting up 2FA',
        description: error.response?.data?.message || 'Something went wrong',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const verify2FA = async () => {
    try {
      setIsLoading(true);
      await axios.post('/api/auth/2fa/verify', { token: verificationCode });
      setIsSetupComplete(true);
      toast({
        title: '2FA Enabled',
        description: 'Two-factor authentication has been successfully enabled.',
        status: 'success',
        duration: 5000,
      });
    } catch (error) {
      toast({
        title: 'Verification Failed',
        description: error.response?.data?.message || 'Invalid verification code',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      p={8}
      borderWidth={1}
      borderRadius={8}
      boxShadow="lg"
      bg={bgColor}
      borderColor={borderColor}
      maxW="md"
      mx="auto"
    >
      <VStack spacing={6}>
        <Heading size="lg">Two-Factor Authentication</Heading>

        {!qrCode && !isSetupComplete && (
          <VStack spacing={4}>
            <Text>
              Enhance your account security by enabling two-factor authentication.
            </Text>
            <Button
              colorScheme="blue"
              onClick={setup2FA}
              isLoading={isLoading}
            >
              Set up 2FA
            </Button>
          </VStack>
        )}

        {qrCode && !isSetupComplete && (
          <VStack spacing={6}>
            <Text>
              1. Install an authenticator app like Google Authenticator or Authy
            </Text>
            <Image src={qrCode} alt="QR Code" boxSize="200px" />
            <Text>
              2. Scan this QR code with your authenticator app or enter this code manually:
            </Text>
            <Text fontFamily="mono" fontSize="lg">
              {secret}
            </Text>
            <Text>
              3. Enter the verification code from your authenticator app:
            </Text>
            <HStack>
              <PinInput
                value={verificationCode}
                onChange={setVerificationCode}
                otp
              >
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
                <PinInputField />
              </PinInput>
            </HStack>
            <Button
              colorScheme="blue"
              onClick={verify2FA}
              isLoading={isLoading}
              isDisabled={verificationCode.length !== 6}
            >
              Verify and Enable
            </Button>
          </VStack>
        )}

        {isSetupComplete && (
          <VStack spacing={4}>
            <Text color="green.500" fontSize="lg">
              Two-factor authentication is now enabled!
            </Text>
            <Text>
              You'll be asked for a verification code when signing in from a new device.
            </Text>
          </VStack>
        )}
      </VStack>
    </Box>
  );
};

export default TwoFactorAuth;