import React from 'react';
import {
  VStack,
  Box,
  Text,
  HStack,
  Button,
  IconButton,
  useToast,
  Skeleton,
  Badge,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Icon
} from '@chakra-ui/react';
import { 
  DeleteIcon, 
  ChevronDownIcon,
  BriefcaseIcon,
  LocationMarkerIcon,
  CurrencyRupeeIcon
} from '@chakra-ui/icons';
import { useQuery, useApiMutation } from '../hooks/useApi';
import { jobsAPI } from '../services/api';

const UserSavedJobs = ({ userId }) => {
  const toast = useToast();
  const [sortBy, setSortBy] = React.useState('date');

  const {
    data: savedJobs,
    loading,
    error,
    refresh
  } = useQuery(() => jobsAPI.getSavedJobs(userId, { sort: sortBy }));

  const { execute: removeSavedJob } = useApiMutation(
    (jobId) => jobsAPI.removeSavedJob(jobId),
    {
      onSuccess: () => {
        toast({
          title: 'Job removed from saved list',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        refresh();
      },
      onError: (error) => {
        toast({
          title: 'Failed to remove job',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not Disclosed';
    if (!max) return `₹${min}+ LPA`;
    return `₹${min} - ${max} LPA`;
  };

  const handleRemove = async (jobId) => {
    await removeSavedJob(jobId);
  };

  if (loading) {
    return (
      <VStack spacing={4} align="stretch">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height="100px" />
        ))}
      </VStack>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" py={10}>
        <Text color="red.500">Error loading saved jobs: {error.message}</Text>
        <Button onClick={refresh} mt={4}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <VStack spacing={4} align="stretch">
      <HStack justify="space-between">
        <Text fontSize="lg" fontWeight="bold">
          {savedJobs.length} Saved Jobs
        </Text>
        <Menu>
          <MenuButton as={Button} rightIcon={<ChevronDownIcon />} size="sm">
            Sort by: {sortBy === 'date' ? 'Date' : 'Relevance'}
          </MenuButton>
          <MenuList>
            <MenuItem onClick={() => setSortBy('date')}>Date</MenuItem>
            <MenuItem onClick={() => setSortBy('relevance')}>Relevance</MenuItem>
          </MenuList>
        </Menu>
      </HStack>

      {savedJobs.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Text color="gray.500">No saved jobs found</Text>
        </Box>
      ) : (
        savedJobs.map((job) => (
          <Box
            key={job.id}
            p={4}
            borderWidth={1}
            borderRadius="lg"
            shadow="sm"
            position="relative"
            _hover={{ shadow: 'md' }}
          >
            <VStack align="stretch" spacing={3}>
              <HStack justify="space-between">
                <VStack align="start" spacing={1}>
                  <Text fontSize="lg" fontWeight="semibold">
                    {job.title}
                  </Text>
                  <Text color="gray.600">
                    {job.companyName}
                  </Text>
                </VStack>
                <IconButton
                  icon={<DeleteIcon />}
                  variant="ghost"
                  colorScheme="red"
                  size="sm"
                  onClick={() => handleRemove(job.id)}
                  aria-label="Remove from saved"
                />
              </HStack>

              <HStack spacing={4}>
                <HStack>
                  <Icon as={LocationMarkerIcon} color="gray.500" />
                  <Text color="gray.600">{job.location}</Text>
                </HStack>
                <HStack>
                  <Icon as={BriefcaseIcon} color="gray.500" />
                  <Text color="gray.600">{job.experienceRequired}</Text>
                </HStack>
                <HStack>
                  <Icon as={CurrencyRupeeIcon} color="gray.500" />
                  <Text color="gray.600">
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </Text>
                </HStack>
              </HStack>

              <HStack spacing={2} flexWrap="wrap">
                {job.skills.map((skill) => (
                  <Badge key={skill} colorScheme="blue" variant="subtle">
                    {skill}
                  </Badge>
                ))}
              </HStack>

              <HStack justify="space-between" align="center">
                <Text fontSize="sm" color="gray.500">
                  Saved on {new Date(job.savedAt).toLocaleDateString()}
                </Text>
                <Button
                  colorScheme="blue"
                  size="sm"
                  onClick={() => window.location.href = `/jobs/${job.id}`}
                >
                  View Job
                </Button>
              </HStack>

              {job.isUrgent && (
                <Badge colorScheme="red" position="absolute" top={2} right={2}>
                  Urgent
                </Badge>
              )}
            </VStack>
          </Box>
        ))
      )}
    </VStack>
  );
};

export default UserSavedJobs;