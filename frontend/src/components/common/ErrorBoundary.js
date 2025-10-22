import React from 'react';
import {
  Box,
  Button,
  Heading,
  Text,
  VStack,
  useColorMode
} from '@chakra-ui/react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // Log the error to an error reporting service
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <FallbackComponent
          error={this.state.error}
          resetError={() => {
            this.setState({ hasError: false });
            window.location.reload();
          }}
        />
      );
    }

    return this.props.children;
  }
}

const FallbackComponent = ({ error, resetError }) => {
  const { colorMode } = useColorMode();

  return (
    <Box
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      p={4}
      bg={colorMode === 'light' ? 'gray.50' : 'gray.900'}
    >
      <VStack spacing={6} maxW="container.md" textAlign="center">
        <Heading size="xl" color="red.500">
          Oops! Something went wrong
        </Heading>
        <Text fontSize="lg" color={colorMode === 'light' ? 'gray.600' : 'gray.300'}>
          We apologize for the inconvenience. An unexpected error has occurred.
        </Text>
        {process.env.NODE_ENV === 'development' && error && (
          <Text
            as="pre"
            p={4}
            bg={colorMode === 'light' ? 'gray.100' : 'gray.700'}
            borderRadius="md"
            fontSize="sm"
            wordBreak="break-word"
            whiteSpace="pre-wrap"
            maxW="100%"
          >
            {error.toString()}
          </Text>
        )}
        <Button colorScheme="blue" onClick={resetError}>
          Refresh Page
        </Button>
      </VStack>
    </Box>
  );
};

export default ErrorBoundary;