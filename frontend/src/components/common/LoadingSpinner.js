import React from 'react';
import {
  Spinner,
  Center,
  VStack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  const color = useColorModeValue('blue.500', 'blue.200');

  return (
    <Center minH="200px">
      <VStack spacing={4}>
        <Spinner
          thickness="4px"
          speed="0.65s"
          emptyColor="gray.200"
          color={color}
          size="xl"
        />
        <Text color="gray.500">{message}</Text>
      </VStack>
    </Center>
  );
};

export default LoadingSpinner;