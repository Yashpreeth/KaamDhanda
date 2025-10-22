import React from 'react';
import {
  VStack,
  HStack,
  Box,
  Text,
  Badge,
  useColorModeValue,
  Heading,
  Button,
  Icon,
  Divider,
  Flex,
  Skeleton,
  Image,
  LinkBox,
  LinkOverlay,
  Stack
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { 
  MdLocationOn, 
  MdBusinessCenter, 
  MdTimelapse,
  MdMonetizationOn,
  MdWork
} from 'react-icons/md';
import { formatDistanceToNow } from 'date-fns';

const JobCard = ({ job }) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const salaryColor = useColorModeValue('green.600', 'green.300');

  return (
    <LinkBox
      as="article"
      p={4}
      borderWidth="1px"
      borderRadius="lg"
      bg={cardBg}
      borderColor={borderColor}
      _hover={{
        shadow: 'md',
        borderColor: 'blue.400',
        transform: 'translateY(-2px)',
        transition: 'all 0.2s ease-in-out'
      }}
    >
      <Stack direction={{ base: 'column', md: 'row' }} spacing={4}>
        {/* Company Logo */}
        <Box flexShrink={0}>
          <Image
            boxSize="60px"
            objectFit="contain"
            src={job.companyLogo || '/default-company-logo.png'}
            alt={`${job.companyName} logo`}
            fallback={<Box boxSize="60px" bg="gray.100" borderRadius="md" />}
          />
        </Box>

        {/* Job Details */}
        <Box flex="1">
          <HStack justify="space-between" align="flex-start" mb={2}>
            <VStack align="flex-start" spacing={1}>
              <LinkOverlay as={RouterLink} to={`/jobs/${job.id}`}>
                <Heading size="md" fontWeight="semibold">
                  {job.title}
                </Heading>
              </LinkOverlay>
              <Text color={textColor} fontSize="md">
                {job.companyName}
              </Text>
            </VStack>
            <HStack spacing={2}>
              {job.isUrgent && (
                <Badge colorScheme="red" variant="solid">
                  Urgent
                </Badge>
              )}
              {job.isRemote && (
                <Badge colorScheme="purple" variant="subtle">
                  Remote
                </Badge>
              )}
              <Badge colorScheme="blue" variant="subtle">
                {job.type}
              </Badge>
            </HStack>
          </HStack>

          {/* Job Metadata */}
          <HStack spacing={4} mb={3} color={textColor} flexWrap="wrap">
            <HStack>
              <Icon as={MdLocationOn} />
              <Text fontSize="sm">{job.location}</Text>
            </HStack>
            <HStack>
              <Icon as={MdBusinessCenter} />
              <Text fontSize="sm">{job.experienceLevel}</Text>
            </HStack>
            <HStack>
              <Icon as={MdWork} />
              <Text fontSize="sm">{`${job.experienceMin}-${job.experienceMax} years`}</Text>
            </HStack>
            {job.salary && (
              <HStack color={salaryColor}>
                <Icon as={MdMonetizationOn} />
                <Text fontSize="sm" fontWeight="medium">
                  {`${job.salaryMin}${job.salaryMax ? '-' + job.salaryMax : '+'} LPA`}
                </Text>
              </HStack>
            )}
            <HStack>
              <Icon as={MdTimelapse} />
              <Text fontSize="sm">
                {formatDistanceToNow(new Date(job.postedDate), { addSuffix: true })}
              </Text>
            </HStack>
          </HStack>

          {/* Skills */}
          <Flex wrap="wrap" gap={2}>
            {job.skills?.map((skill) => (
              <Badge
                key={skill}
                colorScheme="gray"
                variant="subtle"
                fontSize="xs"
              >
                {skill}
              </Badge>
            ))}
          </Flex>
        </Box>

        {/* Action Buttons */}
        <VStack spacing={2} alignItems="stretch">
          <Button
            as={RouterLink}
            to={`/jobs/${job.id}/apply`}
            colorScheme="blue"
            size="sm"
          >
            Apply Now
          </Button>
          <Button
            as={RouterLink}
            to={`/jobs/${job.id}`}
            variant="outline"
            size="sm"
          >
            View Details
          </Button>
        </VStack>
      </Stack>
    </LinkBox>
  );
};

const JobList = ({ 
  jobs = [], 
  isLoading = false, 
  error = null,
  onLoadMore,
  hasMore = false 
}) => {
  if (error) {
    return (
      <Box textAlign="center" py={10}>
        <Text color="red.500">{error}</Text>
      </Box>
    );
  }

  if (!isLoading && jobs.length === 0) {
    return (
      <Box textAlign="center" py={10}>
        <Text>No jobs found matching your criteria.</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={4} align="stretch">
      {/* Loading State */}
      {isLoading && jobs.length === 0 && (
        Array(3).fill(0).map((_, index) => (
          <Box
            key={index}
            p={4}
            borderWidth="1px"
            borderRadius="lg"
          >
            <Stack direction={{ base: 'column', md: 'row' }} spacing={4}>
              <Skeleton height="60px" width="60px" />
              <Box flex="1">
                <Skeleton height="24px" width="200px" mb={2} />
                <Skeleton height="20px" width="150px" mb={3} />
                <HStack spacing={4} mb={3}>
                  <Skeleton height="16px" width="100px" />
                  <Skeleton height="16px" width="100px" />
                  <Skeleton height="16px" width="100px" />
                </HStack>
                <HStack spacing={2}>
                  <Skeleton height="20px" width="60px" />
                  <Skeleton height="20px" width="60px" />
                  <Skeleton height="20px" width="60px" />
                </HStack>
              </Box>
              <VStack spacing={2}>
                <Skeleton height="32px" width="100px" />
                <Skeleton height="32px" width="100px" />
              </VStack>
            </Stack>
          </Box>
        ))
      )}

      {/* Job Cards */}
      {jobs.map((job, index) => (
        <React.Fragment key={job.id}>
          <JobCard job={job} />
          {index < jobs.length - 1 && <Divider />}
        </React.Fragment>
      ))}

      {/* Load More */}
      {hasMore && (
        <Box textAlign="center" py={4}>
          <Button
            onClick={onLoadMore}
            isLoading={isLoading}
            loadingText="Loading more jobs..."
            variant="outline"
          >
            Load More Jobs
          </Button>
        </Box>
      )}
    </VStack>
  );
};

export default JobList;