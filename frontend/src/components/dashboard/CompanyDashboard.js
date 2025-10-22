import React from 'react';
import {
  Box,
  Container,
  Grid,
  GridItem,
  VStack,
  HStack,
  Text,
  Heading,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Icon,
  Button,
  Badge,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Progress,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useColorModeValue,
  Flex,
  SimpleGrid,
  Divider,
  Avatar,
  AvatarGroup,
  IconButton,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Chart
} from '@chakra-ui/react';
import {
  MdWork,
  MdPeople,
  MdTrendingUp,
  MdAssignment,
  MdMoreVert,
  MdAdd,
  MdEdit,
  MdDelete,
  MdRefresh,
  MdSearch,
  MdFilterList,
  MdEmail,
  MdStar,
  MdMessage,
  MdCalendar,
  MdDashboard,
  MdBusiness,
  MdSettings
} from 'react-icons/md';
import { Link as RouterLink } from 'react-router-dom';
import { format } from 'date-fns';
import { JobPostingForm } from '../job/JobPostingForm';

const StatCard = ({ label, value, change, icon, color = "blue" }) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <Box
      p={6}
      borderWidth="1px"
      borderRadius="lg"
      bg={cardBg}
      borderColor={borderColor}
    >
      <HStack spacing={4}>
        <Box
          p={3}
          borderRadius="lg"
          bg={`${color}.50`}
          color={`${color}.500`}
        >
          <Icon as={icon} boxSize={6} />
        </Box>
        <VStack align="start" spacing={0}>
          <Text fontSize="sm" color="gray.500">
            {label}
          </Text>
          <Stat>
            <StatNumber fontSize="2xl">{value}</StatNumber>
            {change && (
              <StatHelpText>
                <StatArrow
                  type={change >= 0 ? 'increase' : 'decrease'}
                />
                {Math.abs(change)}%
              </StatHelpText>
            )}
          </Stat>
        </VStack>
      </HStack>
    </Box>
  );
};

const RecentApplicationsTable = ({ applications, onViewApplication }) => {
  return (
    <Table variant="simple">
      <Thead>
        <Tr>
          <Th>Candidate</Th>
          <Th>Position</Th>
          <Th>Applied Date</Th>
          <Th>Status</Th>
          <Th>Action</Th>
        </Tr>
      </Thead>
      <Tbody>
        {applications.map((app) => (
          <Tr key={app.id}>
            <Td>
              <HStack>
                <Avatar
                  size="sm"
                  name={app.candidateName}
                  src={app.candidateAvatar}
                />
                <VStack align="start" spacing={0}>
                  <Text fontWeight="medium">{app.candidateName}</Text>
                  <Text fontSize="sm" color="gray.500">
                    {app.candidateEmail}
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
                onClick={() => onViewApplication(app.id)}
              >
                View
              </Button>
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

const ActiveJobsTable = ({ jobs, onEditJob, onDeleteJob }) => {
  return (
    <Table variant="simple">
      <Thead>
        <Tr>
          <Th>Position</Th>
          <Th>Applications</Th>
          <Th>Status</Th>
          <Th>Posted Date</Th>
          <Th>Actions</Th>
        </Tr>
      </Thead>
      <Tbody>
        {jobs.map((job) => (
          <Tr key={job.id}>
            <Td>
              <VStack align="start" spacing={0}>
                <Text fontWeight="medium">{job.title}</Text>
                <Text fontSize="sm" color="gray.500">
                  {job.location}
                </Text>
              </VStack>
            </Td>
            <Td>
              <HStack>
                <AvatarGroup size="sm" max={3}>
                  {job.recentApplicants.map((applicant) => (
                    <Avatar
                      key={applicant.id}
                      name={applicant.name}
                      src={applicant.avatar}
                    />
                  ))}
                </AvatarGroup>
                <Text>{job.totalApplications} applicants</Text>
              </HStack>
            </Td>
            <Td>
              <Badge
                colorScheme={job.status === 'active' ? 'green' : 'gray'}
              >
                {job.status}
              </Badge>
            </Td>
            <Td>{format(new Date(job.postedDate), 'MMM dd, yyyy')}</Td>
            <Td>
              <HStack spacing={2}>
                <IconButton
                  size="sm"
                  icon={<Icon as={MdEdit} />}
                  onClick={() => onEditJob(job.id)}
                />
                <IconButton
                  size="sm"
                  icon={<Icon as={MdDelete} />}
                  colorScheme="red"
                  variant="ghost"
                  onClick={() => onDeleteJob(job.id)}
                />
              </HStack>
            </Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

const CompanyDashboard = ({
  company,
  statistics,
  recentApplications,
  activeJobs,
  onNewJob,
  onEditJob,
  onDeleteJob,
  onViewApplication,
  onRefreshData
}) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <Container maxW="7xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Header */}
        <HStack justify="space-between">
          <VStack align="start" spacing={1}>
            <Heading size="lg">Company Dashboard</Heading>
            <Text color="gray.500">
              Welcome back, {company.name}
            </Text>
          </VStack>
          <HStack>
            <Button
              leftIcon={<Icon as={MdAdd} />}
              colorScheme="blue"
              onClick={onOpen}
            >
              Post New Job
            </Button>
            <IconButton
              icon={<Icon as={MdRefresh} />}
              onClick={onRefreshData}
            />
          </HStack>
        </HStack>

        {/* Statistics */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <StatCard
            label="Active Jobs"
            value={statistics.activeJobs}
            change={statistics.jobsGrowth}
            icon={MdWork}
            color="blue"
          />
          <StatCard
            label="Total Applications"
            value={statistics.totalApplications}
            change={statistics.applicationsGrowth}
            icon={MdPeople}
            color="green"
          />
          <StatCard
            label="Profile Views"
            value={statistics.profileViews}
            change={statistics.viewsGrowth}
            icon={MdTrendingUp}
            color="purple"
          />
          <StatCard
            label="Review Rating"
            value={`${statistics.rating}/5`}
            icon={MdStar}
            color="yellow"
          />
        </SimpleGrid>

        {/* Main Content */}
        <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={6}>
          {/* Left Column */}
          <GridItem>
            <VStack spacing={6} align="stretch">
              {/* Active Jobs */}
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                bg={bgColor}
                borderColor={borderColor}
              >
                <HStack justify="space-between" mb={4}>
                  <Heading size="md">Active Job Listings</Heading>
                  <Button
                    as={RouterLink}
                    to="/company/jobs"
                    variant="ghost"
                    size="sm"
                  >
                    View All
                  </Button>
                </HStack>
                <ActiveJobsTable
                  jobs={activeJobs}
                  onEditJob={onEditJob}
                  onDeleteJob={onDeleteJob}
                />
              </Box>

              {/* Applications Chart */}
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                bg={bgColor}
                borderColor={borderColor}
              >
                <Heading size="md" mb={4}>Applications Trend</Heading>
                {/* Add your chart component here */}
              </Box>
            </VStack>
          </GridItem>

          {/* Right Column */}
          <GridItem>
            <VStack spacing={6} align="stretch">
              {/* Recent Applications */}
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                bg={bgColor}
                borderColor={borderColor}
              >
                <HStack justify="space-between" mb={4}>
                  <Heading size="md">Recent Applications</Heading>
                  <Button
                    as={RouterLink}
                    to="/company/applications"
                    variant="ghost"
                    size="sm"
                  >
                    View All
                  </Button>
                </HStack>
                <VStack spacing={4} align="stretch">
                  {recentApplications.map((app) => (
                    <Box
                      key={app.id}
                      p={4}
                      borderWidth="1px"
                      borderRadius="md"
                      _hover={{ bg: bgColor === 'white' ? 'gray.50' : 'gray.700' }}
                    >
                      <HStack justify="space-between">
                        <VStack align="start" spacing={1}>
                          <HStack>
                            <Avatar
                              size="sm"
                              name={app.candidateName}
                              src={app.candidateAvatar}
                            />
                            <Text fontWeight="medium">
                              {app.candidateName}
                            </Text>
                          </HStack>
                          <Text fontSize="sm" color="gray.500">
                            Applied for {app.jobTitle}
                          </Text>
                        </VStack>
                        <Badge colorScheme={
                          app.status === 'ACCEPTED' ? 'green' :
                          app.status === 'REJECTED' ? 'red' :
                          app.status === 'REVIEWING' ? 'blue' : 'yellow'
                        }>
                          {app.status}
                        </Badge>
                      </HStack>
                    </Box>
                  ))}
                </VStack>
              </Box>

              {/* Quick Actions */}
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                bg={bgColor}
                borderColor={borderColor}
              >
                <Heading size="md" mb={4}>Quick Actions</Heading>
                <VStack spacing={3}>
                  <Button
                    leftIcon={<Icon as={MdBusiness} />}
                    width="full"
                    justifyContent="start"
                    variant="ghost"
                    as={RouterLink}
                    to="/company/profile"
                  >
                    Edit Company Profile
                  </Button>
                  <Button
                    leftIcon={<Icon as={MdMessage} />}
                    width="full"
                    justifyContent="start"
                    variant="ghost"
                    as={RouterLink}
                    to="/company/messages"
                  >
                    View Messages
                  </Button>
                  <Button
                    leftIcon={<Icon as={MdSettings} />}
                    width="full"
                    justifyContent="start"
                    variant="ghost"
                    as={RouterLink}
                    to="/company/settings"
                  >
                    Account Settings
                  </Button>
                </VStack>
              </Box>
            </VStack>
          </GridItem>
        </Grid>
      </VStack>

      {/* New Job Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Post New Job</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <JobPostingForm
              companyId={company.id}
              onSubmit={(data) => {
                onNewJob(data);
                onClose();
              }}
              onCancel={onClose}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default CompanyDashboard;