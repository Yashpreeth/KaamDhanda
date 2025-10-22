import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Grid,
  GridItem,
  Text,
  Heading,
  Badge,
  Button,
  Avatar,
  Icon,
  useColorModeValue,
  Divider,
  Link,
  Container,
  Skeleton,
  IconButton,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  Textarea
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import {
  MdEmail,
  MdPhone,
  MdLocationOn,
  MdBusinessCenter,
  MdWork,
  MdSchool,
  MdLink,
  MdDownload,
  MdEdit,
  MdCheckCircle,
  MdCancel,
  MdAccessTime,
  MdPerson,
  MdStar,
  MdMessage
} from 'react-icons/md';
import { format } from 'date-fns';

const StatusBadge = ({ status }) => {
  const STATUS_CONFIG = {
    PENDING: { color: 'yellow', icon: MdAccessTime, label: 'Pending Review' },
    REVIEWING: { color: 'blue', icon: MdPerson, label: 'Under Review' },
    ACCEPTED: { color: 'green', icon: MdCheckCircle, label: 'Accepted' },
    REJECTED: { color: 'red', icon: MdCancel, label: 'Rejected' }
  };

  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;

  return (
    <Badge
      colorScheme={config.color}
      display="flex"
      alignItems="center"
      gap={1}
      px={3}
      py={1}
      borderRadius="full"
    >
      <Icon as={config.icon} />
      {config.label}
    </Badge>
  );
};

const ApplicationDetails = ({
  application,
  isLoading = false,
  error = null,
  viewMode = 'company', // 'company' or 'candidate'
  onStatusChange,
  onDownloadResume,
  onSendMessage,
  onScheduleInterview
}) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [feedback, setFeedback] = React.useState('');
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const sectionBg = useColorModeValue('gray.50', 'gray.800');

  const handleStatusChange = async (newStatus) => {
    try {
      await onStatusChange(application.id, newStatus, feedback);
      onClose();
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

  if (error) {
    return (
      <Container maxW="4xl" py={8}>
        <Text color="red.500" textAlign="center">{error}</Text>
      </Container>
    );
  }

  if (isLoading) {
    return (
      <Container maxW="4xl" py={8}>
        <VStack spacing={6} align="stretch">
          <Skeleton height="100px" />
          <Grid templateColumns="repeat(2, 1fr)" gap={6}>
            <Skeleton height="200px" />
            <Skeleton height="200px" />
          </Grid>
          <Skeleton height="300px" />
        </VStack>
      </Container>
    );
  }

  return (
    <Container maxW="4xl" py={8}>
      <VStack spacing={6} align="stretch">
        {/* Header Section */}
        <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
          <Grid templateColumns={{ base: '1fr', md: 'auto 1fr auto' }} gap={6}>
            <GridItem>
              <Avatar
                size="xl"
                name={application.candidateName}
                src={application.candidateAvatar}
              />
            </GridItem>
            
            <GridItem>
              <VStack align="flex-start" spacing={2}>
                <Heading size="lg">{application.candidateName}</Heading>
                <Text fontSize="lg" color="gray.600">
                  Applied for: {application.jobTitle}
                </Text>
                <HStack spacing={4}>
                  <Text fontSize="sm" color="gray.500">
                    Applied on: {format(new Date(application.appliedDate), 'MMMM dd, yyyy')}
                  </Text>
                  <StatusBadge status={application.status} />
                </HStack>
              </VStack>
            </GridItem>

            {viewMode === 'company' && (
              <GridItem>
                <VStack spacing={2}>
                  <Button
                    colorScheme="blue"
                    leftIcon={<Icon as={MdMessage} />}
                    onClick={onSendMessage}
                  >
                    Send Message
                  </Button>
                  <Button
                    leftIcon={<Icon as={MdDownload} />}
                    onClick={onDownloadResume}
                  >
                    Download Resume
                  </Button>
                </VStack>
              </GridItem>
            )}
          </Grid>
        </Box>

        {/* Main Content */}
        <Grid templateColumns={{ base: '1fr', md: '2fr 1fr' }} gap={6}>
          {/* Left Column */}
          <VStack spacing={6} align="stretch">
            {/* Contact Information */}
            <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
              <Heading size="md" mb={4}>Contact Information</Heading>
              <VStack align="start" spacing={3}>
                <HStack>
                  <Icon as={MdEmail} color="blue.500" />
                  <Link href={`mailto:${application.candidateEmail}`}>
                    {application.candidateEmail}
                  </Link>
                </HStack>
                <HStack>
                  <Icon as={MdPhone} color="green.500" />
                  <Link href={`tel:${application.candidatePhone}`}>
                    {application.candidatePhone}
                  </Link>
                </HStack>
                {application.candidateLocation && (
                  <HStack>
                    <Icon as={MdLocationOn} color="red.500" />
                    <Text>{application.candidateLocation}</Text>
                  </HStack>
                )}
              </VStack>
            </Box>

            {/* Cover Letter */}
            <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
              <Heading size="md" mb={4}>Cover Letter</Heading>
              <Text whiteSpace="pre-wrap">{application.coverLetter}</Text>
            </Box>

            {/* Experience */}
            <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
              <HStack justify="space-between" mb={4}>
                <Heading size="md">Experience</Heading>
                <Text color="gray.500">
                  {application.totalExperience} years total
                </Text>
              </HStack>
              <VStack align="stretch" spacing={4}>
                {application.experiences?.map((exp, index) => (
                  <Box key={index} p={4} bg={sectionBg} borderRadius="md">
                    <Text fontWeight="bold">{exp.title}</Text>
                    <Text color="gray.600">{exp.company}</Text>
                    <Text fontSize="sm" color="gray.500">
                      {format(new Date(exp.startDate), 'MMM yyyy')} - 
                      {exp.endDate ? format(new Date(exp.endDate), 'MMM yyyy') : 'Present'}
                    </Text>
                    <Text mt={2}>{exp.description}</Text>
                  </Box>
                ))}
              </VStack>
            </Box>
          </VStack>

          {/* Right Column */}
          <VStack spacing={6} align="stretch">
            {/* Application Status */}
            {viewMode === 'company' && (
              <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
                <Heading size="md" mb={4}>Application Status</Heading>
                <VStack spacing={4} align="stretch">
                  <Button
                    colorScheme="blue"
                    leftIcon={<Icon as={MdPerson} />}
                    onClick={() => {
                      setFeedback('');
                      onOpen();
                    }}
                  >
                    Update Status
                  </Button>
                  <Button
                    colorScheme="green"
                    leftIcon={<Icon as={MdBusinessCenter} />}
                    onClick={onScheduleInterview}
                  >
                    Schedule Interview
                  </Button>
                </VStack>
              </Box>
            )}

            {/* Skills Match */}
            <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
              <Heading size="md" mb={4}>Skills Match</Heading>
              <VStack align="stretch" spacing={3}>
                {application.skills?.map((skill) => (
                  <HStack key={skill.name} justify="space-between">
                    <Text>{skill.name}</Text>
                    <Badge
                      colorScheme={skill.match >= 70 ? 'green' : 'yellow'}
                    >
                      {skill.match}% match
                    </Badge>
                  </HStack>
                ))}
              </VStack>
            </Box>

            {/* Additional Information */}
            <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
              <Heading size="md" mb={4}>Additional Information</Heading>
              <VStack align="stretch" spacing={3}>
                {application.portfolio && (
                  <HStack>
                    <Icon as={MdLink} />
                    <Link href={application.portfolio} isExternal>
                      Portfolio Website
                    </Link>
                  </HStack>
                )}
                {application.linkedin && (
                  <HStack>
                    <Icon as={MdLink} />
                    <Link href={application.linkedin} isExternal>
                      LinkedIn Profile
                    </Link>
                  </HStack>
                )}
                <HStack>
                  <Icon as={MdSchool} />
                  <Text>{application.education}</Text>
                </HStack>
              </VStack>
            </Box>
          </VStack>
        </Grid>

        {/* Status Update Modal */}
        <Modal isOpen={isOpen} onClose={onClose}>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Update Application Status</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <VStack spacing={4}>
                <Button
                  width="full"
                  leftIcon={<Icon as={MdCheckCircle} />}
                  colorScheme="green"
                  onClick={() => handleStatusChange('ACCEPTED')}
                >
                  Accept Application
                </Button>
                <Button
                  width="full"
                  leftIcon={<Icon as={MdCancel} />}
                  colorScheme="red"
                  onClick={() => handleStatusChange('REJECTED')}
                >
                  Reject Application
                </Button>
                <Textarea
                  placeholder="Add feedback or notes (optional)"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </VStack>
            </ModalBody>
            <ModalFooter>
              <Button onClick={onClose}>Cancel</Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default ApplicationDetails;