import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Badge,
  Button,
  Input,
  Select,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useToast,
  Text,
  Avatar,
  Flex,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  MdFilterList,
  MdSearch,
  MdRefresh,
  MdEmail,
  MdCheck,
  MdClose,
  MdSchedule,
} from 'react-icons/md';
import { format } from 'date-fns';
import { JobStatistics } from '../common/JobStatistics';
import { ActivityTimeline } from '../common/ActivityTimeline';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorAlert } from '../common/ErrorAlert';

const ApplicationDetails = ({ application, onClose, onStatusUpdate }) => {
  const toast = useToast();

  const handleStatusUpdate = async (newStatus) => {
    try {
      await onStatusUpdate(application.id, newStatus);
      toast({
        title: 'Application status updated',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update status',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <VStack spacing={6} align="stretch">
      {/* Candidate Info */}
      <Box>
        <Heading size="md" mb={4}>Candidate Information</Heading>
        <HStack spacing={4}>
          <Avatar
            size="xl"
            name={application.candidate.name}
            src={application.candidate.avatar}
          />
          <VStack align="start" spacing={1}>
            <Text fontWeight="bold">{application.candidate.name}</Text>
            <Text color="gray.500">{application.candidate.email}</Text>
            <Text fontSize="sm">{application.candidate.location}</Text>
            <HStack>
              {application.candidate.skills.map((skill) => (
                <Badge key={skill}>{skill}</Badge>
              ))}
            </HStack>
          </VStack>
        </HStack>
      </Box>

      {/* Application Details */}
      <Box>
        <Heading size="md" mb={4}>Application Details</Heading>
        <VStack align="start" spacing={3}>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Position</Text>
            <Text fontWeight="medium">{application.jobTitle}</Text>
          </HStack>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Applied Date</Text>
            <Text>{format(new Date(application.appliedDate), 'MMM dd, yyyy')}</Text>
          </HStack>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Experience</Text>
            <Text>{application.candidate.experience} years</Text>
          </HStack>
          <HStack justify="space-between" width="full">
            <Text color="gray.500">Status</Text>
            <Badge
              colorScheme={
                application.status === 'ACCEPTED' ? 'green' :
                application.status === 'REJECTED' ? 'red' :
                application.status === 'REVIEWING' ? 'blue' : 'yellow'
              }
            >
              {application.status}
            </Badge>
          </HStack>
        </VStack>
      </Box>

      {/* Resume & Documents */}
      <Box>
        <Heading size="md" mb={4}>Documents</Heading>
        <VStack align="stretch" spacing={3}>
          <Button
            leftIcon={<MdDownload />}
            onClick={() => window.open(application.resumeUrl)}
          >
            Download Resume
          </Button>
          {application.coverLetter && (
            <Button
              leftIcon={<MdDescription />}
              onClick={() => window.open(application.coverLetterUrl)}
            >
              View Cover Letter
            </Button>
          )}
        </VStack>
      </Box>

      {/* Activity Timeline */}
      <Box>
        <Heading size="md" mb={4}>Activity History</Heading>
        <ActivityTimeline
          activities={application.activities}
          maxItems={5}
        />
      </Box>

      {/* Action Buttons */}
      <HStack spacing={4} mt={4}>
        <Button
          leftIcon={<MdEmail />}
          onClick={() => {/* Handle email */}}
        >
          Contact Candidate
        </Button>
        <Button
          leftIcon={<MdSchedule />}
          colorScheme="blue"
          onClick={() => {/* Handle schedule interview */}}
        >
          Schedule Interview
        </Button>
        <Button
          leftIcon={<MdCheck />}
          colorScheme="green"
          onClick={() => handleStatusUpdate('ACCEPTED')}
        >
          Accept
        </Button>
        <Button
          leftIcon={<MdClose />}
          colorScheme="red"
          variant="outline"
          onClick={() => handleStatusUpdate('REJECTED')}
        >
          Reject
        </Button>
      </HStack>
    </VStack>
  );
};

const CompanyApplications = () => {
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
    dispatch(fetchCompanyApplications());
    dispatch(fetchApplicationStatistics());
  }, [dispatch]);

  const handleViewApplication = (application) => {
    setSelectedApplication(application);
    onOpen();
  };

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await dispatch(updateApplicationStatus({ id: applicationId, status: newStatus })).unwrap();
      toast({
        title: 'Status updated successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update status',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const filteredApplications = applications.filter((app) => {
    if (filters.status !== 'all' && app.status !== filters.status) return false;
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      return (
        app.candidate.name.toLowerCase().includes(searchTerm) ||
        app.jobTitle.toLowerCase().includes(searchTerm)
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
          <Heading size="lg">Applications</Heading>
          <IconButton
            icon={<MdRefresh />}
            onClick={() => dispatch(fetchCompanyApplications())}
          />
        </HStack>

        {/* Statistics */}
        <JobStatistics
          stats={[
            {
              label: 'Total Applications',
              value: statistics.total,
              change: statistics.totalGrowth,
              icon: MdAssignment,
              color: 'blue',
            },
            {
              label: 'Under Review',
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
              label: 'Rejected',
              value: statistics.rejected,
              icon: MdClose,
              color: 'red',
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
            <option value="candidateName">Candidate Name</option>
            <option value="jobTitle">Position</option>
          </Select>
        </HStack>

        {/* Applications Table */}
        <Box overflowX="auto">
          <Table variant="simple">
            <Thead>
              <Tr>
                <Th>Candidate</Th>
                <Th>Position</Th>
                <Th>Applied Date</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filteredApplications.map((app) => (
                <Tr key={app.id}>
                  <Td>
                    <HStack>
                      <Avatar
                        size="sm"
                        name={app.candidate.name}
                        src={app.candidate.avatar}
                      />
                      <VStack align="start" spacing={0}>
                        <Text fontWeight="medium">{app.candidate.name}</Text>
                        <Text fontSize="sm" color="gray.500">
                          {app.candidate.email}
                        </Text>
                      </VStack>
                    </HStack>
                  </Td>
                  <Td>{app.jobTitle}</Td>
                  <Td>{format(new Date(app.appliedDate), 'MMM dd, yyyy')}</Td>
                  <Td>
                    <Badge
                      colorScheme={
                        app.status === 'ACCEPTED' ? 'green' :
                        app.status === 'REJECTED' ? 'red' :
                        app.status === 'REVIEWING' ? 'blue' : 'yellow'
                      }
                    >
                      {app.status}
                    </Badge>
                  </Td>
                  <Td>
                    <Button
                      size="sm"
                      onClick={() => handleViewApplication(app)}
                    >
                      View Details
                    </Button>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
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
                onStatusUpdate={handleStatusUpdate}
              />
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Container>
  );
};

export default CompanyApplications;