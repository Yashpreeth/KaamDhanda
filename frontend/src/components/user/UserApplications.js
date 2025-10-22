import React from 'react';
import {
  VStack,
  Box,
  Text,
  Badge,
  HStack,
  Button,
  useToast,
  Skeleton,
  Icon,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Divider
} from '@chakra-ui/react';
import { 
  ChevronDownIcon, 
  CheckIcon, 
  TimeIcon, 
  CloseIcon,
  BriefcaseIcon,
  ChatIcon
} from '@chakra-ui/icons';
import { useQuery } from '../hooks/useApi';
import { jobsAPI } from '../services/api';

const STATUS_COLORS = {
  applied: 'blue',
  reviewing: 'yellow',
  interview: 'purple',
  offer: 'green',
  rejected: 'red',
  withdrawn: 'gray'
};

const STATUS_ICONS = {
  applied: TimeIcon,
  reviewing: TimeIcon,
  interview: ChatIcon,
  offer: CheckIcon,
  rejected: CloseIcon,
  withdrawn: CloseIcon
};

const UserApplications = ({ userId }) => {
  const toast = useToast();
  const [filter, setFilter] = React.useState('all');

  const {
    data: applications,
    loading,
    error,
    refresh
  } = useQuery(() => jobsAPI.getUserApplications(userId, { status: filter }));

  const handleStatusUpdate = async (applicationId, newStatus) => {
    try {
      await jobsAPI.updateApplicationStatus(applicationId, newStatus);
      refresh();
      toast({
        title: 'Status updated',
        status: 'success',
        duration: 3000,
        isClosable: true
      });
    } catch (error) {
      toast({
        title: 'Failed to update status',
        description: error.message,
        status: 'error',
        duration: 5000,
        isClosable: true
      });
    }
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
        <Text color="red.500">Error loading applications: {error.message}</Text>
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
          {applications.length} Applications
        </Text>
        <Menu>
          <MenuButton as={Button} rightIcon={<ChevronDownIcon />} size="sm">
            {filter === 'all' ? 'All Status' : filter.charAt(0).toUpperCase() + filter.slice(1)}
          </MenuButton>
          <MenuList>
            <MenuItem onClick={() => setFilter('all')}>All Status</MenuItem>
            <MenuItem onClick={() => setFilter('applied')}>Applied</MenuItem>
            <MenuItem onClick={() => setFilter('reviewing')}>Under Review</MenuItem>
            <MenuItem onClick={() => setFilter('interview')}>Interview</MenuItem>
            <MenuItem onClick={() => setFilter('offer')}>Offer</MenuItem>
            <MenuItem onClick={() => setFilter('rejected')}>Rejected</MenuItem>
            <MenuItem onClick={() => setFilter('withdrawn')}>Withdrawn</MenuItem>
          </MenuList>
        </Menu>
      </HStack>

      {applications.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Text color="gray.500">No applications found</Text>
        </Box>
      ) : (
        applications.map((application) => (
          <Box
            key={application.id}
            p={4}
            borderWidth={1}
            borderRadius="lg"
            shadow="sm"
          >
            <VStack align="stretch" spacing={3}>
              <HStack justify="space-between">
                <VStack align="start" spacing={1}>
                  <Text fontSize="lg" fontWeight="semibold">
                    {application.jobTitle}
                  </Text>
                  <Text color="gray.600">
                    {application.companyName}
                  </Text>
                </VStack>
                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<ChevronDownIcon />}
                    variant="ghost"
                    size="sm"
                  />
                  <MenuList>
                    {Object.keys(STATUS_COLORS).map((status) => (
                      <MenuItem
                        key={status}
                        onClick={() => handleStatusUpdate(application.id, status)}
                        icon={<Icon as={STATUS_ICONS[status]} />}
                        isDisabled={application.status === status}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </MenuItem>
                    ))}
                    <Divider />
                    <MenuItem onClick={() => window.open(application.jobUrl, '_blank')}>
                      View Job
                    </MenuItem>
                  </MenuList>
                </Menu>
              </HStack>

              <HStack spacing={4}>
                <HStack>
                  <Icon as={BriefcaseIcon} color="gray.500" />
                  <Text color="gray.600">{application.jobType}</Text>
                </HStack>
                <Badge colorScheme={STATUS_COLORS[application.status]}>
                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                </Badge>
              </HStack>

              <HStack justify="space-between">
                <Text fontSize="sm" color="gray.500">
                  Applied on {new Date(application.appliedDate).toLocaleDateString()}
                </Text>
                {application.lastUpdated && (
                  <Text fontSize="sm" color="gray.500">
                    Last updated {new Date(application.lastUpdated).toLocaleDateString()}
                  </Text>
                )}
              </HStack>

              {application.nextStep && (
                <Box
                  mt={2}
                  p={3}
                  bg="blue.50"
                  borderRadius="md"
                >
                  <Text fontSize="sm" fontWeight="medium">
                    Next Step: {application.nextStep}
                  </Text>
                </Box>
              )}
            </VStack>
          </Box>
        ))
      )}
    </VStack>
  );
};

export default UserApplications;