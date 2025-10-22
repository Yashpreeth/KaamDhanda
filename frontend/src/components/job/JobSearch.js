import React, { useEffect } from 'react';
import {
  VStack,
  Box,
  Text,
  useColorModeValue,
  Grid,
  Spinner,
  Button,
  HStack,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { searchJobs, setPage } from '../../redux/slices/jobSearchSlice';
import AdvancedSearchFilters from './AdvancedSearchFilters';
import JobCard from './JobCard';

const JobSearch = () => {
  const dispatch = useDispatch();
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const { filters, results = { jobs: [], totalCount: 0, currentPage: 1, totalPages: 1 }, loading, error } = useSelector((state) => state.jobSearch);

  const handleSearch = (searchFilters) => {
    dispatch(searchJobs({ filters: searchFilters }));
  };

  useEffect(() => {
    dispatch(searchJobs({ filters }));
  }, [filters, dispatch]);

  return (
    <VStack spacing={6} align="stretch">
      <Box
        p={4}
        borderWidth="1px"
        borderRadius="lg"
        bg={bgColor}
        borderColor={borderColor}
        shadow="sm"
      >
        <AdvancedSearchFilters onSearch={handleSearch} />
      </Box>

      {/* Results Section */}
      {loading ? (
        <Box textAlign="center" py={10}>
          <Spinner size="xl" />
        </Box>
      ) : error ? (
        <Box textAlign="center" py={10} color="red.500">
          {error}
        </Box>
      ) : (
        <VStack spacing={6} align="stretch">
          <Text color="gray.600">
            {results.totalCount} jobs found
          </Text>

          <Grid
            templateColumns={{
              base: '1fr',
              md: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
            }}
            gap={6}
          >
            {results.jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </Grid>

          {results.totalPages > 1 && (
            <HStack justify="center" spacing={2}>
              {[...Array(results.totalPages)].map((_, i) => (
                <Button
                  key={i}
                  size="sm"
                  variant={results.currentPage === i + 1 ? 'solid' : 'outline'}
                  colorScheme="blue"
                  onClick={() => dispatch(setPage(i + 1))}
                >
                  {i + 1}
                </Button>
              ))}
            </HStack>
          )}
        </VStack>
      )}
    </VStack>
  );
};

export default JobSearch;