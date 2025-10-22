import React from 'react';
import {
  Container,
  Grid,
  GridItem,
  VStack,
  HStack,
  Text,
  Select,
  InputGroup,
  InputLeftElement,
  Input,
  Icon,
  Button,
  useToast,
  Skeleton
} from '@chakra-ui/react';
import { SearchIcon, FilterIcon } from '@chakra-ui/icons';
import { useInfiniteScroll, useApiMutation } from '../hooks/useApi';
import { jobsAPI } from '../services/api';
import JobCard from '../components/JobCard';
import JobSearchFilters from '../components/JobSearchFilters';

const JobsList = () => {
  const toast = useToast();
  const [filters, setFilters] = React.useState({
    keyword: '',
    location: '',
    experienceMin: 0,
    experienceMax: 15,
    salaryMin: 0,
    salaryMax: 50,
    jobType: [],
    skills: [],
    postedWithin: '',
    sortBy: 'relevance'
  });

  const {
    items: jobs,
    loading,
    hasMore,
    loadMore,
    refresh
  } = useInfiniteScroll(
    (params) => jobsAPI.searchJobs({ ...params, ...filters }),
    { limit: 10 }
  );

  const { execute: saveJob } = useApiMutation(
    (jobId) => jobsAPI.saveJob(jobId),
    {
      onSuccess: () => {
        toast({
          title: 'Job saved successfully',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
      }
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    refresh();
  };

  const handleSortChange = (e) => {
    setFilters(prev => ({
      ...prev,
      sortBy: e.target.value
    }));
    refresh();
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
    refresh();
  };

  const handleFiltersReset = (defaultFilters) => {
    setFilters(prev => ({
      ...prev,
      ...defaultFilters
    }));
    refresh();
  };

  const handleJobSave = async (jobId) => {
    await saveJob(jobId);
  };

  const handleJobApply = (jobId) => {
    toast({
      title: 'Application submitted successfully',
      status: 'success',
      duration: 3000,
      isClosable: true
    });
  };

  return (
    <Container maxW="container.xl" py={8}>
      <Grid templateColumns={{ base: '1fr', lg: '300px 1fr' }} gap={8}>
        <GridItem>
          <JobSearchFilters
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleFiltersReset}
          />
        </GridItem>

        <GridItem>
          <VStack spacing={6} align="stretch">
            {/* Search Bar */}
            <form onSubmit={handleSearch}>
              <HStack spacing={4}>
                <InputGroup size="lg">
                  <InputLeftElement pointerEvents="none">
                    <Icon as={SearchIcon} color="gray.400" />
                  </InputLeftElement>
                  <Input
                    placeholder="Search jobs by title, skills, or company"
                    value={filters.keyword}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      keyword: e.target.value
                    }))}
                  />
                </InputGroup>
                <Button
                  leftIcon={<FilterIcon />}
                  display={{ base: 'block', lg: 'none' }}
                >
                  Filters
                </Button>
              </HStack>
            </form>

            {/* Sort Options */}
            <HStack justify="space-between">
              <Text color="gray.600">
                {jobs.length} jobs found
              </Text>
              <Select
                width="200px"
                value={filters.sortBy}
                onChange={handleSortChange}
              >
                <option value="relevance">Most Relevant</option>
                <option value="recent">Most Recent</option>
                <option value="salary-high">Highest Salary</option>
                <option value="salary-low">Lowest Salary</option>
              </Select>
            </HStack>

            {/* Job Cards */}
            <VStack spacing={4} align="stretch">
              {loading && !jobs.length ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} height="200px" borderRadius="lg" />
                ))
              ) : (
                jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    onSave={handleJobSave}
                    onApply={handleJobApply}
                  />
                ))
              )}
            </VStack>

            {/* Load More */}
            {hasMore && (
              <Button
                onClick={loadMore}
                isLoading={loading}
                width="full"
                variant="outline"
              >
                Load More Jobs
              </Button>
            )}
          </VStack>
        </GridItem>
      </Grid>
    </Container>
  );
};

export default JobsList;