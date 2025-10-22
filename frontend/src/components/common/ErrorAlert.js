import React from 'react';
import {
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  VStack,
  Button,
  Icon,
} from '@chakra-ui/react';
import { MdRefresh } from 'react-icons/md';

const ErrorAlert = ({
  title = 'Error',
  message = 'Something went wrong',
  onRetry,
}) => {
  return (
    <Alert
      status="error"
      variant="subtle"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      textAlign="center"
      borderRadius="lg"
      p={6}
    >
      <VStack spacing={4}>
        <AlertIcon boxSize="40px" mr={0} />
        <AlertTitle fontSize="lg">
          {title}
        </AlertTitle>
        <AlertDescription maxWidth="sm">
          {message}
        </AlertDescription>
        {onRetry && (
          <Button
            leftIcon={<Icon as={MdRefresh} />}
            colorScheme="red"
            variant="outline"
            onClick={onRetry}
          >
            Try Again
          </Button>
        )}
      </VStack>
    </Alert>
  );
};

export default ErrorAlert;