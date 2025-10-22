import React from 'react';
import {
  Box,
  VStack,
  Heading,
  SimpleGrid,
  useColorModeValue,
} from '@chakra-ui/react';
import JobCard from './JobCard';

const SimilarJobs = ({ jobs }) => {
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  if (!jobs || jobs.length === 0) return null;

  return (
    <Box
      p={6}
      borderWidth="1px"
      borderRadius="lg"
      bg={bgColor}
      borderColor={borderColor}
    >
      <VStack align="stretch" spacing={4}>
        <Heading size="md">Similar Jobs</Heading>
        <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} isCompact />
          ))}
        </SimpleGrid>
      </VStack>
    </Box>
  );
};

export default SimilarJobs;