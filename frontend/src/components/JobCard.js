import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Badge,
  Button,
  Icon,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Tooltip
} from '@chakra-ui/react';
import { 
  BriefcaseIcon, 
  LocationMarkerIcon, 
  CurrencyRupeeIcon,
  ClockIcon,
  BookmarkIcon
} from '@chakra-ui/icons';
import { format } from 'date-fns';
import { useApiMutation } from '../hooks/useApi';
import { jobsAPI } from '../services/api';
import JobApplicationForm from './JobApplicationForm';

const JobCard = ({ job, onSave, onApply }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { 
    execute: saveJob, 
    loading: saving 
  } = useApiMutation(() => jobsAPI.saveJob(job.id));

  const handleSave = async (e) => {
    e.stopPropagation();
    await saveJob();
    if (onSave) onSave(job.id);
  };

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Not Disclosed';
    if (!max) return `₹${min}+ LPA`;
    return `₹${min} - ${max} LPA`;
  };

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      p={4}
      bg="white"
      shadow="sm"
      _hover={{ shadow: 'md' }}
      cursor="pointer"
      onClick={onOpen}
    >
      <HStack justify="space-between" mb={3}>
        <VStack align="start" spacing={1}>
          <Text fontSize="lg" fontWeight="bold" color="blue.600">
            {job.title}
          </Text>
          <Text fontSize="md" color="gray.600">
            {job.companyName}
          </Text>
        </VStack>
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<Icon as={BookmarkIcon} />}
          onClick={handleSave}
          isLoading={saving}
        >
          Save
        </Button>
      </HStack>

      <HStack spacing={4} mb={3}>
        <HStack>
          <Icon as={LocationMarkerIcon} color="gray.500" />
          <Text fontSize="sm" color="gray.600">{job.location}</Text>
        </HStack>
        <HStack>
          <Icon as={BriefcaseIcon} color="gray.500" />
          <Text fontSize="sm" color="gray.600">{job.experienceRequired}</Text>
        </HStack>
        <HStack>
          <Icon as={CurrencyRupeeIcon} color="gray.500" />
          <Text fontSize="sm" color="gray.600">
            {formatSalary(job.salaryMin, job.salaryMax)}
          </Text>
        </HStack>
      </HStack>

      <VStack align="start" spacing={2} mb={4}>
        <Text fontSize="sm" noOfLines={3}>
          {job.description}
        </Text>
        
        <HStack flexWrap="wrap" spacing={2}>
          {job.skills.map((skill) => (
            <Badge key={skill} colorScheme="blue" variant="subtle">
              {skill}
            </Badge>
          ))}
        </HStack>
      </VStack>

      <HStack justify="space-between" align="center">
        <HStack>
          <Icon as={ClockIcon} color="gray.500" />
          <Text fontSize="sm" color="gray.500">
            Posted {format(new Date(job.postedAt), 'MMM d, yyyy')}
          </Text>
        </HStack>

        <Tooltip 
          label={job.isUrgent ? 'Urgent hiring' : ''} 
          isDisabled={!job.isUrgent}
        >
          <Button 
            colorScheme={job.isUrgent ? 'red' : 'blue'}
            size="sm"
          >
            Apply Now
          </Button>
        </Tooltip>
      </HStack>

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
                if (onApply) onApply(job.id);
              }}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default JobCard;