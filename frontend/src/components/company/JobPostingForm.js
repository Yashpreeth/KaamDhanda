import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Button,
  HStack,
  Switch,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Box,
  Text,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  useToast,
  InputGroup,
  InputRightElement,
  Divider
} from '@chakra-ui/react';
import { AddIcon } from '@chakra-ui/icons';
import { useForm, Controller } from 'react-hook-form';
import { useApiMutation } from '../hooks/useApi';
import { jobsAPI } from '../services/api';

const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Contract',
  'Internship',
  'Freelance'
];

const EXPERIENCE_LEVELS = [
  'Entry Level',
  'Associate',
  'Mid-Senior Level',
  'Senior Level',
  'Director',
  'Executive'
];

const EDUCATION_LEVELS = [
  'High School',
  'Bachelor\'s Degree',
  'Master\'s Degree',
  'PhD',
  'Other'
];

const JobPostingForm = ({ companyId, initialData, onSubmit, onCancel }) => {
  const [skills, setSkills] = React.useState(initialData?.skills || []);
  const [newSkill, setNewSkill] = React.useState('');
  const toast = useToast();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      type: initialData?.type || 'Full-time',
      location: initialData?.location || '',
      experienceLevel: initialData?.experienceLevel || 'Entry Level',
      experienceMin: initialData?.experienceMin || 0,
      experienceMax: initialData?.experienceMax || 5,
      educationLevel: initialData?.educationLevel || '',
      salaryMin: initialData?.salaryMin || '',
      salaryMax: initialData?.salaryMax || '',
      isRemote: initialData?.isRemote || false,
      isUrgent: initialData?.isUrgent || false,
      status: initialData?.status || 'draft'
    }
  });

  const { execute: saveJob, loading } = useApiMutation(
    initialData
      ? (data) => jobsAPI.updateJob(initialData.id, data)
      : (data) => jobsAPI.createJob({ ...data, companyId }),
    {
      onSuccess: () => {
        toast({
          title: initialData ? 'Job updated successfully' : 'Job created successfully',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        onSubmit();
      },
      onError: (error) => {
        toast({
          title: initialData ? 'Failed to update job' : 'Failed to create job',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const handleSkillAdd = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleSkillRemove = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const onFormSubmit = async (data) => {
    await saveJob({
      ...data,
      skills
    });
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <VStack spacing={6} align="stretch">
        <FormControl isInvalid={errors.title}>
          <FormLabel>Job Title *</FormLabel>
          <Input
            {...register('title', {
              required: 'Job title is required',
              minLength: {
                value: 3,
                message: 'Job title must be at least 3 characters'
              }
            })}
          />
          <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.description}>
          <FormLabel>Job Description *</FormLabel>
          <Textarea
            {...register('description', {
              required: 'Job description is required',
              minLength: {
                value: 100,
                message: 'Description must be at least 100 characters'
              }
            })}
            rows={8}
          />
          <FormErrorMessage>{errors.description?.message}</FormErrorMessage>
        </FormControl>

        <HStack spacing={6}>
          <FormControl isInvalid={errors.type}>
            <FormLabel>Job Type *</FormLabel>
            <Select {...register('type', { required: 'Job type is required' })}>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
            <FormErrorMessage>{errors.type?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.experienceLevel}>
            <FormLabel>Experience Level *</FormLabel>
            <Select {...register('experienceLevel', { required: 'Experience level is required' })}>
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </Select>
            <FormErrorMessage>{errors.experienceLevel?.message}</FormErrorMessage>
          </FormControl>
        </HStack>

        <HStack spacing={6}>
          <FormControl isInvalid={errors.experienceMin || errors.experienceMax}>
            <FormLabel>Experience Required (Years) *</FormLabel>
            <HStack spacing={4}>
              <NumberInput min={0} max={50}>
                <NumberInputField
                  {...register('experienceMin', {
                    required: 'Minimum experience is required'
                  })}
                  placeholder="Min"
                />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
              <Text>to</Text>
              <NumberInput min={0} max={50}>
                <NumberInputField
                  {...register('experienceMax', {
                    required: 'Maximum experience is required'
                  })}
                  placeholder="Max"
                />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </HStack>
            <FormErrorMessage>
              {errors.experienceMin?.message || errors.experienceMax?.message}
            </FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.educationLevel}>
            <FormLabel>Education Level *</FormLabel>
            <Select {...register('educationLevel', { required: 'Education level is required' })}>
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </Select>
            <FormErrorMessage>{errors.educationLevel?.message}</FormErrorMessage>
          </FormControl>
        </HStack>

        <FormControl>
          <FormLabel>Required Skills</FormLabel>
          <InputGroup>
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add required skills"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSkillAdd();
                }
              }}
            />
            <InputRightElement width="4.5rem">
              <Button h="1.75rem" size="sm" onClick={handleSkillAdd}>
                <AddIcon />
              </Button>
            </InputRightElement>
          </InputGroup>
          <Wrap spacing={2} mt={2}>
            {skills.map((skill) => (
              <WrapItem key={skill}>
                <Tag size="md" borderRadius="full" variant="solid" colorScheme="blue">
                  <TagLabel>{skill}</TagLabel>
                  <TagCloseButton onClick={() => handleSkillRemove(skill)} />
                </Tag>
              </WrapItem>
            ))}
          </Wrap>
        </FormControl>

        <FormControl isInvalid={errors.location}>
          <FormLabel>Location *</FormLabel>
          <Input
            {...register('location', {
              required: 'Location is required'
            })}
          />
          <FormErrorMessage>{errors.location?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.salaryMin || errors.salaryMax}>
          <FormLabel>Annual Salary Range (LPA)</FormLabel>
          <HStack spacing={4}>
            <NumberInput min={0}>
              <NumberInputField
                {...register('salaryMin')}
                placeholder="Min"
              />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
            <Text>to</Text>
            <NumberInput min={0}>
              <NumberInputField
                {...register('salaryMax')}
                placeholder="Max"
              />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
          </HStack>
          <FormErrorMessage>
            {errors.salaryMin?.message || errors.salaryMax?.message}
          </FormErrorMessage>
        </FormControl>

        <HStack spacing={8}>
          <FormControl display="flex" alignItems="center">
            <FormLabel mb="0">Remote Work</FormLabel>
            <Controller
              name="isRemote"
              control={control}
              render={({ field }) => (
                <Switch
                  isChecked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </FormControl>

          <FormControl display="flex" alignItems="center">
            <FormLabel mb="0">Urgent Hiring</FormLabel>
            <Controller
              name="isUrgent"
              control={control}
              render={({ field }) => (
                <Switch
                  isChecked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </FormControl>
        </HStack>

        <Divider />

        <FormControl isInvalid={errors.status}>
          <FormLabel>Status</FormLabel>
          <Select {...register('status')}>
            <option value="draft">Save as Draft</option>
            <option value="active">Publish Now</option>
          </Select>
          <FormErrorMessage>{errors.status?.message}</FormErrorMessage>
        </FormControl>

        <HStack spacing={4} justify="flex-end">
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            type="submit"
            colorScheme="blue"
            isLoading={isSubmitting || loading}
            loadingText="Saving..."
          >
            {initialData ? 'Update Job' : 'Create Job'}
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};

export default JobPostingForm;