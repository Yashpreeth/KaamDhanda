import React from 'react';
import { useSelector } from 'react-redux';
import { Box, Text, Code, VStack } from '@chakra-ui/react';

const DebugDisplay = () => {
  const auth = useSelector((state) => state.auth);
  const jobSearch = useSelector((state) => state.jobSearch);

  return (
    <VStack align="start" spacing={4} p={4} bg="gray.100" borderRadius="md">
      <Box>
        <Text fontWeight="bold">Auth State:</Text>
        <Code>{JSON.stringify(auth, null, 2)}</Code>
      </Box>
      <Box>
        <Text fontWeight="bold">Job Search State:</Text>
        <Code>{JSON.stringify(jobSearch, null, 2)}</Code>
      </Box>
    </VStack>
  );
};

export default DebugDisplay;