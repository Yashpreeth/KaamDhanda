import React from 'react';
import {
  VStack,
  HStack,
  Box,
  Button,
  Text,
  Badge,
  useToast,
  Skeleton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  Divider,
  useDisclosure
} from '@chakra-ui/react';
import { 
  AddIcon, 
  ChevronDownIcon,
  EditIcon,
  DeleteIcon,
  ViewIcon
} from '@chakra-ui/icons';
import { useQuery, useApiMutation } from '../hooks/useApi';
import { jobsAPI } from '../services/api';
import JobPostingForm from './JobPostingForm';
import Modal from '../common/Modal';

const CompanyJobs = ({ companyId }) => {
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [selectedJob, setSelectedJob] = React.useState(null);
  const [filter, setFilter] = React.useState('active');

  const {
    data: jobs,
    loading,
    error,
    refresh
  } = useQuery(() => jobsAPI.getCompanyJobs(companyId, { status: filter }));

  const { execute: deleteJob } = useApiMutation(
    (jobId) => jobsAPI.deleteJob(jobId),
    {
      onSuccess: () => {
        toast({
          title: 'Job deleted successfully',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        refresh();
      },
      onError: (error) => {
        toast({
          title: 'Failed to delete job',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const handleEdit = (job) => {
    setSelectedJob(job);
    onOpen();
  };

  const handleDelete = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      await deleteJob(jobId);
    }
  };

  const handleFormSubmit = () => {
    onClose();
    setSelectedJob(null);
    refresh();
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
        <Text color="red.500">Error loading jobs: {error.message}</Text>
        <Button onClick={refresh} mt={4}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <VStack spacing={4} align="stretch">
      <HStack justify="space-between">
        <Menu>
          <MenuButton as={Button} rightIcon={<ChevronDownIcon />}>
            {filter === 'active' ? 'Active Jobs' : 'All Jobs'}
          </MenuButton>
          <MenuList>
            <MenuItem onClick={() => setFilter('active')}>Active Jobs</MenuItem>
            <MenuItem onClick={() => setFilter('all')}>All Jobs</MenuItem>
            <MenuItem onClick={() => setFilter('draft')}>Drafts</MenuItem>
            <MenuItem onClick={() => setFilter('closed')}>Closed Jobs</MenuItem>
          </MenuList>
        </Menu>

        <Button
          leftIcon={<AddIcon />}
          colorScheme="blue"
          onClick={() => {
            setSelectedJob(null);
            onOpen();
          }}
        >
          Post New Job
        </Button>
      </HStack>

      {jobs.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Text color="gray.500">No jobs found</Text>
        </Box>
      ) : (
        jobs.map((job) => (
          <Box
            key={job.id}
            p={4}
            borderWidth={1}
            borderRadius="lg"
            shadow="sm"
          >
            <VStack align="stretch" spacing={3}>
              <HStack justify="space-between">
                <VStack align="start" spacing={1}>
                  <Text fontSize="lg" fontWeight="semibold">
                    {job.title}
                  </Text>
                  <HStack spacing={2}>
                    <Badge colorScheme={getStatusColor(job.status)}>
                      {job.status}
                    </Badge>
                    {job.isUrgent && (
                      <Badge colorScheme="red">Urgent</Badge>
                    )}
                  </HStack>
                </VStack>

                <HStack>
                  <IconButton
                    icon={<ViewIcon />}
                    variant="ghost"
                    onClick={() => window.open(`/jobs/${job.id}`, '_blank')}
                    aria-label="View job"
                  />
                  <IconButton
                    icon={<EditIcon />}
                    variant="ghost"
                    onClick={() => handleEdit(job)}
                    aria-label="Edit job"
                  />
                  <IconButton
                    icon={<DeleteIcon />}
                    variant="ghost"
                    colorScheme="red"
                    onClick={() => handleDelete(job.id)}
                    aria-label="Delete job"
                  />
                </HStack>
              </HStack>

              <HStack spacing={4} color="gray.600">
                <Text>{job.location}</Text>
                <Text>•</Text>
                <Text>{job.type}</Text>
                <Text>•</Text>
                <Text>{formatSalaryRange(job.salaryMin, job.salaryMax)}</Text>
              </HStack>

              <Divider />

              <HStack justify="space-between">
                <HStack spacing={4}>
                  <Text fontSize="sm">
                    Posted: {new Date(job.postedAt).toLocaleDateString()}
                  </Text>
                  <Text fontSize="sm">
                    Applications: {job.applicationCount}
                  </Text>
                </HStack>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.location.href = `/jobs/${job.id}/applications`}
                >
                  View Applications
                </Button>
              </HStack>
            </VStack>
          </Box>
        ))
      )}

      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size="2xl"
        title={selectedJob ? 'Edit Job Posting' : 'Create Job Posting'}
      >
        <JobPostingForm
          companyId={companyId}
          initialData={selectedJob}
          onSubmit={handleFormSubmit}
          onCancel={onClose}
        />
      </Modal>
    </VStack>
  );
};

const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'green';
    case 'draft':
      return 'gray';
    case 'closed':
      return 'red';
    default:
      return 'blue';
  }
};

const formatSalaryRange = (min, max) => {
  if (!min && !max) return 'Not Disclosed';
  if (!max) return `₹${min}+ LPA`;
  return `₹${min} - ${max} LPA`;
};

export default CompanyJobs;