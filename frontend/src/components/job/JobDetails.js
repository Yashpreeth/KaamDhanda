import React, { useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Badge,
  Button,
  Image,
  Icon,
  useColorModeValue,
  Container,
  List,
  ListItem,
  ListIcon,
  Grid,
  GridItem,
  useToast,
  Skeleton,
  Flex,
  Link,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure
} from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  MdLocationOn,
  MdBusinessCenter,
  MdMonetizationOn,
  MdWork,
  MdCheckCircle,
  MdTimeline,
  MdSchool,
  MdBookmark,
  MdShare,
  MdFlag
} from 'react-icons/md';
import { formatDistanceToNow } from 'date-fns';
import JobApplicationForm from '../JobApplicationForm';

import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  fetchJobDetails,
  applyForJob,
  toggleSaveJob,
  fetchSimilarJobs
} from '../../redux/slices/jobDetailsSlice';

const JobDetails = ({ onApply }) => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentJob: job, loading: isLoading, error, savedJobs } = useSelector(state => state.jobDetails);
  const isSaved = savedJobs.includes(id);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const navigate = useNavigate();
  const toast = useToast();

  const bgColor = useColorModeValue('white', 'gray.700');
  const textColor = useColorModeValue('gray.600', 'gray.300');
  const sectionBg = useColorModeValue('gray.50', 'gray.800');

  useEffect(() => {
    if (id) {
      dispatch(fetchJobDetails(id));
      dispatch(fetchSimilarJobs(id));
    }
  }, [id, dispatch]);

  if (error) {
    return (
      <Container maxW="4xl" py={8}>
        <Box textAlign="center">
          <Text color="red.500">{error}</Text>
        </Box>
      </Container>
    );
  }

  if (isLoading) {
    return (
      <Container maxW="4xl" py={8}>
        <VStack spacing={6} align="stretch">
          <HStack spacing={4}>
            <Skeleton height="80px" width="80px" />
            <VStack align="flex-start" flex={1}>
              <Skeleton height="24px" width="60%" />
              <Skeleton height="20px" width="40%" />
            </VStack>
          </HStack>
          <Skeleton height="200px" />
          <Grid templateColumns="repeat(2, 1fr)" gap={4}>
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} height="24px" />
            ))}
          </Grid>
        </VStack>
      </Container>
    );
  }

  const handleApply = async () => {
    try {
      await dispatch(applyForJob(id)).unwrap();
      onOpen(); // Open success modal
    } catch (error) {
      toast({
        title: 'Application Failed',
        description: error,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleSave = async () => {
    try {
      await dispatch(toggleSaveJob(id)).unwrap();
      toast({
        title: isSaved ? 'Job Removed from Saved' : 'Job Saved Successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Action Failed',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: job.title,
        text: `Check out this job: ${job.title} at ${job.companyName}`,
        url: window.location.href
      });
    } catch (error) {
      // Fallback to copying to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Link copied to clipboard',
        status: 'success',
        duration: 2000
      });
    }
  };

  return (
    <Container maxW="4xl" py={8}>
      <VStack spacing={6} align="stretch">
        {/* Header Section */}
        <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
          <Grid templateColumns={{ base: '1fr', md: 'auto 1fr auto' }} gap={6}>
            {/* Company Logo */}
            <GridItem>
              <Image
                boxSize="80px"
                objectFit="contain"
                src={job.companyLogo}
                alt={`${job.companyName} logo`}
                fallback={<Box boxSize="80px" bg="gray.100" borderRadius="md" />}
              />
            </GridItem>

            {/* Job Title and Company Info */}
            <GridItem>
              <VStack align="flex-start" spacing={2}>
                <Heading size="lg">{job.title}</Heading>
                <Link
                  as={RouterLink}
                  to={`/companies/${job.companyId}`}
                  color="blue.500"
                  fontSize="lg"
                >
                  {job.companyName}
                </Link>
                <HStack spacing={4} color={textColor}>
                  <HStack>
                    <Icon as={MdLocationOn} />
                    <Text>{job.location}</Text>
                  </HStack>
                  <HStack>
                    <Icon as={MdTimeline} />
                    <Text>
                      Posted {formatDistanceToNow(new Date(job.postedDate), { addSuffix: true })}
                    </Text>
                  </HStack>
                </HStack>
              </VStack>
            </GridItem>

            {/* Action Buttons */}
            <GridItem>
              <VStack spacing={2}>
                <Button
                  colorScheme="blue"
                  size="lg"
                  width="full"
                  leftIcon={<Icon as={MdWork} />}
                  onClick={handleApply}
                >
                  Apply Now
                </Button>
                <HStack>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Icon as={MdBookmark} />}
                    onClick={handleSave}
                    color={isSaved ? 'blue.500' : undefined}
                  >
                    {isSaved ? 'Saved' : 'Save'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Icon as={MdShare} />}
                    onClick={handleShare}
                  >
                    Share
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Icon as={MdFlag} />}
                    onClick={() => {
                      toast({
                        title: 'Job reported',
                        description: 'Thank you for your report. We will review it shortly.',
                        status: 'success',
                        duration: 3000,
                      });
                    }}
                  >
                    Report
                  </Button>
                </HStack>
              </VStack>
            </GridItem>
          </Grid>

          {/* Job Highlights */}
          <Grid
            templateColumns={{ base: '1fr', md: 'repeat(3, 1fr)' }}
            gap={4}
            mt={6}
          >
            <HStack p={3} bg={sectionBg} borderRadius="md">
              <Icon as={MdBusinessCenter} color="blue.500" />
              <VStack align="start" spacing={0}>
                <Text fontSize="sm" color={textColor}>Job Type</Text>
                <Text fontWeight="medium">{job.type}</Text>
              </VStack>
            </HStack>
            <HStack p={3} bg={sectionBg} borderRadius="md">
              <Icon as={MdWork} color="green.500" />
              <VStack align="start" spacing={0}>
                <Text fontSize="sm" color={textColor}>Experience</Text>
                <Text fontWeight="medium">{`${job.experienceMin}-${job.experienceMax} years`}</Text>
              </VStack>
            </HStack>
            <HStack p={3} bg={sectionBg} borderRadius="md">
              <Icon as={MdMonetizationOn} color="yellow.500" />
              <VStack align="start" spacing={0}>
                <Text fontSize="sm" color={textColor}>Salary</Text>
                <Text fontWeight="medium">
                  {job.salaryMin && job.salaryMax
                    ? `${job.salaryMin}-${job.salaryMax} LPA`
                    : 'Not Disclosed'}
                </Text>
              </VStack>
            </HStack>
          </Grid>
        </Box>

        {/* Job Description */}
        <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
          <Heading size="md" mb={4}>Job Description</Heading>
          <Text whiteSpace="pre-wrap">{job.description}</Text>
        </Box>

        {/* Requirements and Skills */}
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={6}>
          {/* Requirements */}
          <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
            <Heading size="md" mb={4}>Requirements</Heading>
            <List spacing={3}>
              <ListItem>
                <ListIcon as={MdSchool} color="green.500" />
                <Text display="inline" fontWeight="medium">Education: </Text>
                {job.educationLevel}
              </ListItem>
              <ListItem>
                <ListIcon as={MdWork} color="green.500" />
                <Text display="inline" fontWeight="medium">Experience Level: </Text>
                {job.experienceLevel}
              </ListItem>
              {job.requirements?.map((req, index) => (
                <ListItem key={index}>
                  <ListIcon as={MdCheckCircle} color="green.500" />
                  {req}
                </ListItem>
              ))}
            </List>
          </Box>

          {/* Skills */}
          <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
            <Heading size="md" mb={4}>Required Skills</Heading>
            <Flex wrap="wrap" gap={2}>
              {job.skills?.map((skill) => (
                <Badge
                  key={skill}
                  colorScheme="blue"
                  variant="subtle"
                  px={3}
                  py={1}
                  borderRadius="full"
                >
                  {skill}
                </Badge>
              ))}
            </Flex>
          </Box>
        </Grid>

        {/* Company Overview */}
        <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
          <Heading size="md" mb={4}>About {job.companyName}</Heading>
          <Text mb={4}>{job.companyDescription}</Text>
          <Button
            as={RouterLink}
            to={`/companies/${job.companyId}`}
            variant="outline"
            colorScheme="blue"
          >
            View Company Profile
          </Button>
        </Box>

        {/* Similar Jobs */}
        {job.similarJobs && job.similarJobs.length > 0 && (
          <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor}>
            <Heading size="md" mb={4}>Similar Jobs</Heading>
            <VStack spacing={4} align="stretch">
              {job.similarJobs.map((similarJob) => (
                <Box
                  key={similarJob.id}
                  p={4}
                  borderWidth="1px"
                  borderRadius="md"
                  _hover={{ bg: sectionBg }}
                  cursor="pointer"
                  onClick={() => navigate(`/jobs/${similarJob.id}`)}
                >
                  <HStack justify="space-between">
                    <VStack align="start" spacing={1}>
                      <Text fontWeight="medium">{similarJob.title}</Text>
                      <Text fontSize="sm" color={textColor}>{similarJob.companyName}</Text>
                    </VStack>
                    <Badge colorScheme="blue">{similarJob.type}</Badge>
                  </HStack>
                </Box>
              ))}
            </VStack>
          </Box>
        )}
      </VStack>

      {/* Application Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Apply for {job.title}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <JobApplicationForm
              jobId={job.id}
              onSuccess={() => {
                onClose();
                if (onApply) onApply();
                toast({
                  title: 'Application submitted successfully',
                  status: 'success',
                  duration: 3000,
                  isClosable: true
                });
              }}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default JobDetails;