import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Button,
  useToast,
  Text,
  HStack,
  IconButton,
  Box,
  Badge
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { AttachmentIcon, DeleteIcon } from '@chakra-ui/icons';
import { useApiMutation } from '../hooks/useApi';
import { jobsAPI } from '../services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const JobApplicationForm = ({ jobId, onSuccess }) => {
  const toast = useToast();
  const [resume, setResume] = React.useState(null);
  const fileInputRef = React.useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm();

  const { execute: submitApplication, loading } = useApiMutation(
    (data) => jobsAPI.submitApplication(jobId, data),
    {
      onSuccess: () => {
        toast({
          title: 'Application submitted successfully',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        reset();
        setResume(null);
        if (onSuccess) onSuccess();
      },
      onError: (error) => {
        toast({
          title: 'Failed to submit application',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a PDF or Word document',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: 'File too large',
        description: 'Please upload a file smaller than 5MB',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
      return;
    }

    setResume(file);
  };

  const onSubmit = async (data) => {
    if (!resume) {
      toast({
        title: 'Resume required',
        description: 'Please upload your resume',
        status: 'error',
        duration: 3000,
        isClosable: true
      });
      return;
    }

    const formData = new FormData();
    formData.append('resume', resume);
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    await submitApplication(formData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={4} align="stretch">
        <Text fontSize="sm" color="gray.600" mb={2}>
          All fields marked with * are required
        </Text>

        <FormControl isInvalid={errors.name}>
          <FormLabel>Full Name *</FormLabel>
          <Input
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' }
            })}
          />
          <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.email}>
          <FormLabel>Email *</FormLabel>
          <Input
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })}
          />
          <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.phone}>
          <FormLabel>Phone Number *</FormLabel>
          <Input
            {...register('phone', {
              required: 'Phone number is required',
              pattern: {
                value: /^[0-9]{10}$/,
                message: 'Invalid phone number'
              }
            })}
          />
          <FormErrorMessage>{errors.phone?.message}</FormErrorMessage>
        </FormControl>

        <FormControl>
          <FormLabel>Current Company</FormLabel>
          <Input {...register('currentCompany')} />
        </FormControl>

        <FormControl>
          <FormLabel>LinkedIn Profile</FormLabel>
          <Input
            type="url"
            {...register('linkedin', {
              pattern: {
                value: /^https:\/\/[a-z]{2,3}\.linkedin\.com\/.*$/,
                message: 'Invalid LinkedIn URL'
              }
            })}
          />
        </FormControl>

        <FormControl>
          <FormLabel>Portfolio/Website</FormLabel>
          <Input
            type="url"
            {...register('website', {
              pattern: {
                value: /^https?:\/\/.+\..+$/,
                message: 'Invalid URL'
              }
            })}
          />
        </FormControl>

        <FormControl isInvalid={errors.experience}>
          <FormLabel>Years of Experience *</FormLabel>
          <Input
            type="number"
            {...register('experience', {
              required: 'Experience is required',
              min: { value: 0, message: 'Experience cannot be negative' }
            })}
          />
          <FormErrorMessage>{errors.experience?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.coverLetter}>
          <FormLabel>Cover Letter *</FormLabel>
          <Textarea
            {...register('coverLetter', {
              required: 'Cover letter is required',
              minLength: { value: 100, message: 'Cover letter must be at least 100 characters' }
            })}
            placeholder="Why are you interested in this position?"
            rows={5}
          />
          <FormErrorMessage>{errors.coverLetter?.message}</FormErrorMessage>
        </FormControl>

        <FormControl>
          <FormLabel>Resume/CV *</FormLabel>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            ref={fileInputRef}
            style={{ display: 'none' }}
          />
          
          {resume ? (
            <Box borderWidth={1} p={3} borderRadius="md">
              <HStack justify="space-between">
                <HStack>
                  <AttachmentIcon />
                  <Text>{resume.name}</Text>
                  <Badge colorScheme="green">
                    {(resume.size / (1024 * 1024)).toFixed(2)}MB
                  </Badge>
                </HStack>
                <IconButton
                  icon={<DeleteIcon />}
                  size="sm"
                  variant="ghost"
                  colorScheme="red"
                  onClick={() => setResume(null)}
                />
              </HStack>
            </Box>
          ) : (
            <Button
              leftIcon={<AttachmentIcon />}
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              width="full"
            >
              Upload Resume/CV
            </Button>
          )}
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting || loading}
          loadingText="Submitting..."
        >
          Submit Application
        </Button>
      </VStack>
    </form>
  );
};

export default JobApplicationForm;