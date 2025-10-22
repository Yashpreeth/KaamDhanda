import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Badge,
  useColorModeValue,
  Icon,
  Avatar,
  Flex,
  Button,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Select,
  Input,
  InputGroup,
  InputLeftElement,
  Skeleton,
  useToast
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import {
  MdMoreVert,
  MdSearch,
  MdFilterList,
  MdCheckCircle,
  MdCancel,
  MdAccessTime,
  MdPerson,
  MdWork,
  MdDateRange,
  MdEmail,
  MdPhone
} from 'react-icons/md';
import { format } from 'date-fns';

const APPLICATION_STATUS = {
  PENDING: {
    label: 'Pending',
    color: 'yellow',
    icon: MdAccessTime
  },
  REVIEWING: {
    label: 'Reviewing',
    color: 'blue',
    icon: MdPerson
  },
  ACCEPTED: {
    label: 'Accepted',
    color: 'green',
    icon: MdCheckCircle
  },
  REJECTED: {
    label: 'Rejected',
    color: 'red',
    icon: MdCancel
  }
};

const StatusBadge = ({ status }) => {
  const statusConfig = APPLICATION_STATUS[status] || APPLICATION_STATUS.PENDING;
  
  return (
    <Badge
      colorScheme={statusConfig.color}
      display="flex"
      alignItems="center"
      gap={1}
    >
      <Icon as={statusConfig.icon} />
      {statusConfig.label}
    </Badge>
  );
};

const ApplicationList = ({
  applications = [],
  isLoading = false,
  error = null,
  viewMode = 'company', // 'company' or 'candidate'
  onStatusChange,
  onViewApplication,
  onDeleteApplication,
  onDownloadResume
}) => {
  const [filterStatus, setFilterStatus] = React.useState('');
  const [searchQuery, setSearchQuery] = React.useState('');
  const toast = useToast();
  
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverBg = useColorModeValue('gray.50', 'gray.600');

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await onStatusChange(applicationId, newStatus);
      toast({
        title: 'Status updated successfully',
        status: 'success',
        duration: 2000
      });
    } catch (error) {
      toast({
        title: 'Failed to update status',
        description: error.message,
        status: 'error',
        duration: 3000
      });
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesStatus = !filterStatus || app.status === filterStatus;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery ||
      app.jobTitle.toLowerCase().includes(searchLower) ||
      app.companyName.toLowerCase().includes(searchLower) ||
      app.candidateName.toLowerCase().includes(searchLower);
    return matchesStatus && matchesSearch;
  });

  if (error) {
    return (
      <Box textAlign="center" py={8}>
        <Text color="red.500">{error}</Text>
      </Box>
    );
  }

  return (
    <Box>
      {/* Filters and Search */}
      <HStack spacing={4} mb={6}>
        <InputGroup maxW="300px">
          <InputLeftElement>
            <Icon as={MdSearch} color="gray.400" />
          </InputLeftElement>
          <Input
            placeholder={viewMode === 'company' ? "Search candidates..." : "Search jobs..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </InputGroup>
        <Select
          placeholder="Filter by status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          maxW="200px"
        >
          {Object.entries(APPLICATION_STATUS).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </Select>
      </HStack>

      {/* Applications Table */}
      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        bg={bgColor}
        borderColor={borderColor}
      >
        <Table variant="simple">
          <Thead>
            <Tr>
              <Th>
                {viewMode === 'company' ? 'Candidate' : 'Job'}
              </Th>
              <Th>{viewMode === 'company' ? 'Job Applied' : 'Company'}</Th>
              <Th>Applied Date</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {isLoading ? (
              Array(5).fill(0).map((_, index) => (
                <Tr key={index}>
                  <Td><Skeleton height="40px" /></Td>
                  <Td><Skeleton height="40px" /></Td>
                  <Td><Skeleton height="40px" /></Td>
                  <Td><Skeleton height="40px" /></Td>
                  <Td><Skeleton height="40px" /></Td>
                </Tr>
              ))
            ) : filteredApplications.length === 0 ? (
              <Tr>
                <Td colSpan={5} textAlign="center" py={8}>
                  No applications found
                </Td>
              </Tr>
            ) : (
              filteredApplications.map((application) => (
                <Tr 
                  key={application.id}
                  _hover={{ bg: hoverBg }}
                  cursor="pointer"
                >
                  <Td>
                    <HStack spacing={3}>
                      <Avatar
                        size="sm"
                        name={application.candidateName}
                        src={application.candidateAvatar}
                      />
                      <VStack align="start" spacing={0}>
                        <Text fontWeight="medium">
                          {application.candidateName}
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                          {application.candidateEmail}
                        </Text>
                      </VStack>
                    </HStack>
                  </Td>
                  <Td>
                    <VStack align="start" spacing={0}>
                      <Text fontWeight="medium">
                        {application.jobTitle}
                      </Text>
                      <Text fontSize="sm" color="gray.500">
                        {application.companyName}
                      </Text>
                    </VStack>
                  </Td>
                  <Td>
                    {format(new Date(application.appliedDate), 'MMM dd, yyyy')}
                  </Td>
                  <Td>
                    <StatusBadge status={application.status} />
                  </Td>
                  <Td>
                    <HStack spacing={2}>
                      <Button
                        size="sm"
                        onClick={() => onViewApplication(application.id)}
                      >
                        View
                      </Button>
                      {viewMode === 'company' && (
                        <Menu>
                          <MenuButton
                            as={IconButton}
                            icon={<Icon as={MdMoreVert} />}
                            variant="ghost"
                            size="sm"
                          />
                          <MenuList>
                            <MenuItem
                              icon={<Icon as={MdWork} />}
                              onClick={() => handleStatusChange(application.id, 'REVIEWING')}
                            >
                              Mark as Reviewing
                            </MenuItem>
                            <MenuItem
                              icon={<Icon as={MdCheckCircle} />}
                              onClick={() => handleStatusChange(application.id, 'ACCEPTED')}
                            >
                              Accept Application
                            </MenuItem>
                            <MenuItem
                              icon={<Icon as={MdCancel} />}
                              onClick={() => handleStatusChange(application.id, 'REJECTED')}
                            >
                              Reject Application
                            </MenuItem>
                            <MenuItem
                              icon={<Icon as={MdDateRange} />}
                              onClick={() => onDownloadResume(application.id)}
                            >
                              Download Resume
                            </MenuItem>
                          </MenuList>
                        </Menu>
                      )}
                    </HStack>
                  </Td>
                </Tr>
              ))
            )}
          </Tbody>
        </Table>
      </Box>
    </Box>
  );
};

export default ApplicationList;