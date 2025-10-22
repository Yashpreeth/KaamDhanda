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
  IconButton,
  Tag,
  TagLabel,
  TagRightIcon,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton
} from '@chakra-ui/react';
import {
  MdWork,
  MdBookmark,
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
  MdPerson,
  MdSettings,
  MdFileUpload
} from 'react-icons/md';
import { Link as RouterLink } from 'react-router-dom';
import { format } from 'date-fns';
import { ResumeUploadForm } from '../profile/ResumeUploadForm';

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

const ApplicationsTable = ({ applications, onViewApplication }) => {
  return (
    <Table variant="simple">
      <Thead>
        <Tr>
          <Th>Company</Th>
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
                  name={app.companyName}
                  src={app.companyLogo}
                />
                <Text fontWeight="medium">{app.companyName}</Text>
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

const SavedJobsGrid = ({ savedJobs, onApply, onRemove }) => {
  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
      {savedJobs.map((job) => (
        <Box
          key={job.id}
          p={4}
          borderWidth="1px"
          borderRadius="lg"
          _hover={{ borderColor: 'blue.500' }}
        >
          <VStack align="stretch" spacing={3}>
            <HStack justify="space-between">
              <HStack>
                <Avatar
                  size="sm"
                  name={job.companyName}
                  src={job.companyLogo}
                />
                <VStack align="start" spacing={0}>
                  <Text fontWeight="medium">{job.title}</Text>
                  <Text fontSize="sm" color="gray.500">
                    {job.companyName}
                  </Text>
                </VStack>
              </HStack>
              <IconButton
                size="sm"
                icon={<Icon as={MdDelete} />}
                variant="ghost"
                colorScheme="red"
                onClick={() => onRemove(job.id)}
              />
            </HStack>
            <HStack wrap="wrap" spacing={2}>
              <Tag size="sm" variant="subtle">
                <TagLabel>{job.location}</TagLabel>
              </Tag>
              <Tag size="sm" variant="subtle">
                <TagLabel>{job.type}</TagLabel>
              </Tag>
              <Tag size="sm" variant="subtle">
                <TagLabel>{job.salary}</TagLabel>
              </Tag>
            </HStack>
            <Button
              size="sm"
              colorScheme="blue"
              onClick={() => onApply(job.id)}
            >
              Apply Now
            </Button>
          </VStack>
        </Box>
      ))}
    </SimpleGrid>
  );
};

const CandidateDashboard = ({
  candidate,
  statistics,
  applications,
  savedJobs,
  recommendedJobs,
  onViewApplication,
  onApplyJob,
  onRemoveSavedJob,
  onUpdateProfile,
  onUploadResume,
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
            <Heading size="lg">Candidate Dashboard</Heading>
            <Text color="gray.500">
              Welcome back, {candidate.name}
            </Text>
          </VStack>
          <HStack>
            <Button
              leftIcon={<Icon as={MdFileUpload} />}
              colorScheme="blue"
              onClick={onOpen}
            >
              Update Resume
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
            label="Total Applications"
            value={statistics.totalApplications}
            change={statistics.applicationsGrowth}
            icon={MdAssignment}
            color="blue"
          />
          <StatCard
            label="Saved Jobs"
            value={statistics.savedJobs}
            icon={MdBookmark}
            color="purple"
          />
          <StatCard
            label="Profile Views"
            value={statistics.profileViews}
            change={statistics.viewsGrowth}
            icon={MdTrendingUp}
            color="green"
          />
          <StatCard
            label="Profile Completion"
            value={`${statistics.profileCompletion}%`}
            icon={MdPerson}
            color="orange"
          />
        </SimpleGrid>

        {/* Main Content */}
        <Grid templateColumns={{ base: '1fr', lg: '2fr 1fr' }} gap={6}>
          {/* Left Column */}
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
                    to="/applications"
                    variant="ghost"
                    size="sm"
                  >
                    View All
                  </Button>
                </HStack>
                <ApplicationsTable
                  applications={applications}
                  onViewApplication={onViewApplication}
                />
              </Box>

              {/* Saved Jobs */}
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                bg={bgColor}
                borderColor={borderColor}
              >
                <HStack justify="space-between" mb={4}>
                  <Heading size="md">Saved Jobs</Heading>
                  <Button
                    as={RouterLink}
                    to="/saved-jobs"
                    variant="ghost"
                    size="sm"
                  >
                    View All
                  </Button>
                </HStack>
                <SavedJobsGrid
                  savedJobs={savedJobs}
                  onApply={onApplyJob}
                  onRemove={onRemoveSavedJob}
                />
              </Box>
            </VStack>
          </GridItem>

          {/* Right Column */}
          <GridItem>
            <VStack spacing={6} align="stretch">
              {/* Profile Completion */}
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                bg={bgColor}
                borderColor={borderColor}
              >
                <VStack align="stretch" spacing={4}>
                  <HStack justify="space-between">
                    <Heading size="md">Profile Completion</Heading>
                    <Button
                      as={RouterLink}
                      to="/profile"
                      variant="ghost"
                      size="sm"
                    >
                      Update
                    </Button>
                  </HStack>
                  <Progress
                    value={statistics.profileCompletion}
                    size="lg"
                    colorScheme="blue"
                    borderRadius="full"
                  />
                  <Text fontSize="sm" color="gray.500">
                    Complete your profile to increase visibility to employers
                  </Text>
                </VStack>
              </Box>

              {/* Recommended Jobs */}
              <Box
                p={6}
                borderWidth="1px"
                borderRadius="lg"
                bg={bgColor}
                borderColor={borderColor}
              >
                <Heading size="md" mb={4}>Recommended Jobs</Heading>
                <VStack spacing={4} align="stretch">
                  {recommendedJobs.map((job) => (
                    <Box
                      key={job.id}
                      p={4}
                      borderWidth="1px"
                      borderRadius="md"
                      _hover={{ bg: bgColor === 'white' ? 'gray.50' : 'gray.700' }}
                    >
                      <VStack align="stretch" spacing={2}>
                        <HStack justify="space-between">
                          <HStack>
                            <Avatar
                              size="sm"
                              name={job.companyName}
                              src={job.companyLogo}
                            />
                            <VStack align="start" spacing={0}>
                              <Text fontWeight="medium">
                                {job.title}
                              </Text>
                              <Text fontSize="sm" color="gray.500">
                                {job.companyName}
                              </Text>
                            </VStack>
                          </HStack>
                          <Badge colorScheme="green">
                            {job.matchPercentage}% Match
                          </Badge>
                        </HStack>
                        <Button
                          size="sm"
                          variant="outline"
                          colorScheme="blue"
                          as={RouterLink}
                          to={`/jobs/${job.id}`}
                        >
                          View Details
                        </Button>
                      </VStack>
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
                    leftIcon={<Icon as={MdPerson} />}
                    width="full"
                    justifyContent="start"
                    variant="ghost"
                    as={RouterLink}
                    to="/profile"
                  >
                    Edit Profile
                  </Button>
                  <Button
                    leftIcon={<Icon as={MdMessage} />}
                    width="full"
                    justifyContent="start"
                    variant="ghost"
                    as={RouterLink}
                    to="/messages"
                  >
                    View Messages
                  </Button>
                  <Button
                    leftIcon={<Icon as={MdSettings} />}
                    width="full"
                    justifyContent="start"
                    variant="ghost"
                    as={RouterLink}
                    to="/settings"
                  >
                    Account Settings
                  </Button>
                </VStack>
              </Box>
            </VStack>
          </GridItem>
        </Grid>
      </VStack>

      {/* Resume Upload Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Resume</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <ResumeUploadForm
              candidateId={candidate.id}
              onSubmit={(data) => {
                onUploadResume(data);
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

export default CandidateDashboard;