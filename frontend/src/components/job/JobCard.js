import React from 'react';
import {
  Box,
  Heading,
  Text,
  Badge,
  HStack,
  VStack,
  Button,
  useColorModeValue,
  Icon,
} from '@chakra-ui/react';
import { FaBuilding, FaMapMarkerAlt, FaClock, FaMoneyBillWave } from 'react-icons/fa';
import { Link as RouterLink } from 'react-router-dom';

const JobCard = ({ job }) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <Box
      p={5}
      borderWidth="1px"
      borderRadius="lg"
      borderColor={borderColor}
      bg={cardBg}
      _hover={{
        borderColor: 'blue.500',
        transform: 'translateY(-2px)',
        transition: 'all 0.2s ease-in-out',
      }}
    >
      <VStack align="stretch" spacing={4}>
        <HStack justify="space-between">
          <Heading size="md" noOfLines={2}>
            {job.title}
          </Heading>
          <Badge
            colorScheme={job.jobType === 'Full-time' ? 'green' : 'purple'}
            fontSize="sm"
          >
            {job.jobType}
          </Badge>
        </HStack>

        <VStack align="stretch" spacing={2}>
          <HStack>
            <Icon as={FaBuilding} color="gray.500" />
            <Text color="gray.600">{job.companyName}</Text>
          </HStack>

          <HStack>
            <Icon as={FaMapMarkerAlt} color="gray.500" />
            <Text color="gray.600">
              {job.location} {job.remote && '• Remote'}
            </Text>
          </HStack>

          <HStack>
            <Icon as={FaClock} color="gray.500" />
            <Text color="gray.600">{job.experienceLevel}</Text>
          </HStack>

          {job.salaryRange && (
            <HStack>
              <Icon as={FaMoneyBillWave} color="gray.500" />
              <Text color="gray.600">
                {typeof job.salaryRange === 'object'
                  ? `$${job.salaryRange.min.toLocaleString()} - $${job.salaryRange.max.toLocaleString()}`
                  : job.salaryRange}
              </Text>
            </HStack>
          )}
        </VStack>

        {job.skills && (
          <HStack spacing={2} wrap="wrap">
            {job.skills.slice(0, 4).map((skill, index) => (
              <Badge key={index} colorScheme="blue" variant="subtle">
                {skill}
              </Badge>
            ))}
            {job.skills.length > 4 && (
              <Badge colorScheme="gray" variant="subtle">
                +{job.skills.length - 4} more
              </Badge>
            )}
          </HStack>
        )}

        <Text noOfLines={2} color="gray.600" fontSize="sm">
          {job.description}
        </Text>

        <HStack spacing={4} pt={2}>
          <Button
            as={RouterLink}
            to={`/jobs/${job.id}`}
            colorScheme="blue"
            size="sm"
            flex={1}
          >
            View Details
          </Button>
          <Button
            colorScheme="blue"
            variant="outline"
            size="sm"
            flex={1}
          >
            Quick Apply
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

export default JobCard;