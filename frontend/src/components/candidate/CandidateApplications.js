import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Button,
  Input,
  Select,
  IconButton,
  SimpleGrid,
  Avatar,
  useToast,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  Progress,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  MdFilterList,
  MdSearch,
  MdRefresh,
  MdEmail,
  MdLocationOn,
  MdBusinessCenter,
  MdAttachMoney,
} from 'react-icons/md';
import { format } from 'date-fns';
import { JobStatistics } from '../common/JobStatistics';
import { ActivityTimeline } from '../common/ActivityTimeline';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorAlert } from '../common/ErrorAlert';

const ApplicationCard = ({ application, onView }) => {
  const statusColors = {
    PENDING: 'yellow',
    REVIEWING: 'blue',
    ACCEPTED: 'green',
    REJECTED: 'red',
  };

  return (
    <Box
      p={6}
      borderWidth="1px"
      borderRadius="lg"
      _hover={{ shadow: 'md' }}
      transition="all 0.2s"
    >
      <VStack align="stretch" spacing={4}>
        <HStack justify="space-between">
          <HStack>
            <Avatar
              size="md"
              name={application.company.name}
              src={application.company.logo}
            />
            <VStack align="start" spacing={0}>
              <Text fontWeight="bold">{application.jobTitle}</Text>
              <Text color="gray.500">{application.company.name}</Text>
            </VStack>
          </HStack>
          <Badge colorScheme={statusColors[application.status]}>
            {application.status}
          </Badge>
        </HStack>

        <HStack spacing={4} color="gray.600">
          <HStack>
            <MdLocationOn />
            <Text>{application.location}</Text>
          </HStack>
          <HStack>
            <MdBusinessCenter />
            <Text>{application.jobType}</Text>
          </HStack>
          <HStack>
            <MdAttachMoney />
            <Text>{application.salary}</Text>
          </HStack>
        </HStack>

        <VStack align="start" spacing={2}>
          <Text fontWeight="medium">Application Progress</Text>
          <Progress
            value={
              application.status === 'ACCEPTED' ? 100 :
              application.status === 'REVIEWING' ? 66 :
              application.status === 'REJECTED' ? 100 :
              33
            }
            size="sm"
            width="100%"
            colorScheme={statusColors[application.status]}
          />
          <Text fontSize="sm" color="gray.500">
            Applied on {format(new Date(application.appliedDate), 'MMM dd, yyyy')}
          </Text>
        </VStack>

        <HStack>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<MdEmail />}
            onClick={() => window.location.href = `mailto:${application.company.email}`}
          >
            Contact
          </Button>
          <Button
            size="sm"
            colorScheme="blue"
            onClick={() => onView(application)}
          >
            View Details
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

const ApplicationDetails = ({ application, onClose }) => {
  return (
    <VStack spacing={6} align="stretch">
      {/* Company Info */}
      <Box>
        <Heading size="md" mb={4}>Company Information</Heading>
        <HStack spacing={4}>
          <Avatar
            size="xl"
            name={application.company.name}
            src={application.company.logo}
          />
          <VStack align="start" spacing={1}>
            <Text fontWeight="bold">{application.company.name}</Text>
            <Text color="gray.500">{application.company.industry}</Text>
            <Text fontSize="sm">{application.company.location}</Text>
          </VStack>
        </HStack>
      </Box>

      {/* Job Details */}
      <Box>
        <Heading size="md" mb={4}>Job Details</Heading>
        <VStack align="start" spacing={3}>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Position</Text>
            <Text fontWeight="medium">{application.jobTitle}</Text>
          </HStack>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Type</Text>
            <Text>{application.jobType}</Text>
          </HStack>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Salary</Text>
            <Text>{application.salary}</Text>
          </HStack>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Location</Text>
            <Text>{application.location}</Text>
          </HStack>
        </VStack>
      </Box>

      {/* Application Status */}
      <Box>
        <Heading size="md" mb={4}>Application Status</Heading>
        <VStack align="stretch" spacing={4}>
          <HStack justify="space-between">
            <Text>Current Status</Text>
            <Badge
              colorScheme={
                application.status === 'ACCEPTED' ? 'green' :
                application.status === 'REJECTED' ? 'red' :
                application.status === 'REVIEWING' ? 'blue' : 'yellow'
              }
              fontSize="md"
              py={1}
              px={3}
            >
              {application.status}
            </Badge>
          </HStack>
          <Box>
            <Text mb={2}>Progress</Text>
            <Progress
              value={
                application.status === 'ACCEPTED' ? 100 :
                application.status === 'REVIEWING' ? 66 :
                application.status === 'REJECTED' ? 100 :
                33
              }
              size="lg"
              colorScheme={
                application.status === 'ACCEPTED' ? 'green' :
                application.status === 'REJECTED' ? 'red' :
                application.status === 'REVIEWING' ? 'blue' : 'yellow'
              }
            />
          </Box>
        </VStack>
      </Box>

      {/* Activity Timeline */}
      <Box>
        <Heading size="md" mb={4}>Application History</Heading>
        <ActivityTimeline
          activities={application.activities}
          maxItems={5}
        />
      </Box>

      {/* Actions */}
      <HStack spacing={4} mt={4}>
        <Button
          leftIcon={<MdEmail />}
          colorScheme="blue"
          onClick={() => window.location.href = `mailto:${application.company.email}`}
        >
          Contact Company
        </Button>
        {application.status === 'ACCEPTED' && (
          <Button
            colorScheme="green"
            onClick={() => {/* Handle offer acceptance */}}
          >
            Accept Offer
          </Button>
        )}
      </HStack>
    </VStack>
  );
};

const CandidateApplications = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    search: '',
    sortBy: 'appliedDate',
  });

  const {
    applications,
    statistics,
    loading,
    error,
  } = useSelector((state) => state.applications);

  useEffect(() => {
    dispatch(fetchCandidateApplications());
    dispatch(fetchApplicationStatistics());
  }, [dispatch]);

  const handleViewApplication = (application) => {
    setSelectedApplication(application);
    onOpen();
  };

  const filteredApplications = applications.filter((app) => {
    if (filters.status !== 'all' && app.status !== filters.status) return false;
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      return (
        app.jobTitle.toLowerCase().includes(searchTerm) ||
        app.company.name.toLowerCase().includes(searchTerm)
      );
    }
    return true;
  });

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorAlert message={error} />;

  return (
    <Container maxW="7xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Header */}
        <HStack justify="space-between">
          <Heading size="lg">My Applications</Heading>
          <IconButton
            icon={<MdRefresh />}
            onClick={() => dispatch(fetchCandidateApplications())}
          />
        </HStack>

        {/* Statistics */}
        <JobStatistics
          stats={[
            {
              label: 'Total Applications',
              value: statistics.total,
              icon: MdAssignment,
              color: 'blue',
            },
            {
              label: 'In Review',
              value: statistics.reviewing,
              icon: MdSearch,
              color: 'yellow',
            },
            {
              label: 'Accepted',
              value: statistics.accepted,
              icon: MdCheck,
              color: 'green',
            },
            {
              label: 'Response Rate',
              value: `${statistics.responseRate}%`,
              change: statistics.responseRateGrowth,
              icon: MdTrendingUp,
              color: 'purple',
            },
          ]}
        />

        {/* Filters */}
        <HStack spacing={4}>
          <Input
            placeholder="Search applications..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            maxW="300px"
          />
          <Select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            maxW="200px"
          >
            <option value="all">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="REVIEWING">Reviewing</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
          </Select>
          <Select
            value={filters.sortBy}
            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            maxW="200px"
          >
            <option value="appliedDate">Applied Date</option>
            <option value="companyName">Company Name</option>
            <option value="jobTitle">Position</option>
          </Select>
        </HStack>

        {/* Applications Grid */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {filteredApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              onView={handleViewApplication}
            />
          ))}
        </SimpleGrid>
      </VStack>

      {/* Application Details Drawer */}
      <Drawer
        isOpen={isOpen}
        placement="right"
        onClose={onClose}
        size="md"
      >
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>Application Details</DrawerHeader>
          <DrawerBody>
            {selectedApplication && (
              <ApplicationDetails
                application={selectedApplication}
                onClose={onClose}
              />
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Container>
  );
};

export default CandidateApplications;