import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Select,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Button,
  HStack,
  Box,
  Text,
  useToast,
  FormErrorMessage,
  Divider,
  SimpleGrid,
  Tag,
  TagLabel,
  TagCloseButton,
  Input as ChakraInput
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const schema = yup.object().shape({
  title: yup.string().required('Job title is required'),
  department: yup.string().required('Department is required'),
  location: yup.string().required('Location is required'),
  type: yup.string().required('Employment type is required'),
  experience: yup.object().shape({
    min: yup.number().required('Minimum experience is required'),
    max: yup.number().required('Maximum experience is required')
  }),
  salary: yup.object().shape({
    min: yup.number().required('Minimum salary is required'),
    max: yup.number().required('Maximum salary is required'),
    currency: yup.string().required('Currency is required')
  }),
  description: yup.string().required('Job description is required'),
  requirements: yup.array().of(yup.string()).min(1, 'At least one requirement is needed'),
  responsibilities: yup.array().of(yup.string()).min(1, 'At least one responsibility is needed'),
  qualifications: yup.array().of(yup.string()).min(1, 'At least one qualification is needed'),
  skills: yup.array().of(yup.string()).min(1, 'At least one skill is required'),
  benefits: yup.array().of(yup.string()),
  deadline: yup.date().min(new Date(), 'Deadline must be in the future')
});

const TagInput = ({ value = [], onChange, placeholder }) => {
  const [inputValue, setInputValue] = React.useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!value.includes(inputValue.trim())) {
        onChange([...value, inputValue.trim()]);
      }
      setInputValue('');
    }
  };

  const handleRemove = (tag) => {
    onChange(value.filter((t) => t !== tag));
  };

  return (
    <Box>
      <ChakraInput
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        mb={2}
      />
      <Box display="flex" flexWrap="wrap" gap={2}>
        {value.map((tag, index) => (
          <Tag key={index} size="md" borderRadius="full" variant="solid">
            <TagLabel>{tag}</TagLabel>
            <TagCloseButton onClick={() => handleRemove(tag)} />
          </Tag>
        ))}
      </Box>
    </Box>
  );
};

const JobPostingForm = ({ companyId, initialData, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: initialData || {
      companyId,
      title: '',
      department: '',
      location: '',
      type: '',
      experience: { min: 0, max: 0 },
      salary: { min: 0, max: 0, currency: 'USD' },
      description: '',
      requirements: [],
      responsibilities: [],
      qualifications: [],
      skills: [],
      benefits: [],
      deadline: ''
    }
  });

  const toast = useToast();

  const onSubmitForm = async (data) => {
    try {
      await onSubmit(data);
      toast({
        title: 'Job Posted Successfully',
        status: 'success',
        duration: 3000,
        isClosable: true
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)}>
      <VStack spacing={6} align="stretch">
        {/* Basic Information */}
        <Box>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Basic Information
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <FormControl isInvalid={errors.title}>
              <FormLabel>Job Title</FormLabel>
              <Input {...register('title')} />
              <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.department}>
              <FormLabel>Department</FormLabel>
              <Input {...register('department')} />
              <FormErrorMessage>{errors.department?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.location}>
              <FormLabel>Location</FormLabel>
              <Input {...register('location')} />
              <FormErrorMessage>{errors.location?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.type}>
              <FormLabel>Employment Type</FormLabel>
              <Select {...register('type')}>
                <option value="">Select type</option>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Internship</option>
                <option value="FREELANCE">Freelance</option>
              </Select>
              <FormErrorMessage>{errors.type?.message}</FormErrorMessage>
            </FormControl>
          </SimpleGrid>
        </Box>

        <Divider />

        {/* Experience and Salary */}
        <Box>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Experience and Salary
          </Text>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <FormControl isInvalid={errors.experience?.min}>
              <FormLabel>Experience Range (Years)</FormLabel>
              <HStack>
                <NumberInput min={0} max={50}>
                  <NumberInputField {...register('experience.min')} placeholder="Min" />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
                <NumberInput min={0} max={50}>
                  <NumberInputField {...register('experience.max')} placeholder="Max" />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </HStack>
              <FormErrorMessage>
                {errors.experience?.min?.message || errors.experience?.max?.message}
              </FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.salary?.min}>
              <FormLabel>Salary Range</FormLabel>
              <HStack>
                <Select {...register('salary.currency')} width="100px">
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="INR">INR</option>
                </Select>
                <NumberInput min={0}>
                  <NumberInputField {...register('salary.min')} placeholder="Min" />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
                <NumberInput min={0}>
                  <NumberInputField {...register('salary.max')} placeholder="Max" />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
              </HStack>
              <FormErrorMessage>
                {errors.salary?.min?.message || errors.salary?.max?.message}
              </FormErrorMessage>
            </FormControl>
          </SimpleGrid>
        </Box>

        <Divider />

        {/* Job Details */}
        <Box>
          <Text fontSize="lg" fontWeight="bold" mb={4}>
            Job Details
          </Text>
          <VStack spacing={4}>
            <FormControl isInvalid={errors.description}>
              <FormLabel>Job Description</FormLabel>
              <Textarea
                {...register('description')}
                rows={5}
                placeholder="Describe the role and its context within your organization"
              />
              <FormErrorMessage>{errors.description?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.requirements}>
              <FormLabel>Requirements</FormLabel>
              <Controller
                name="requirements"
                control={control}
                render={({ field }) => (
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Press Enter to add a requirement"
                  />
                )}
              />
              <FormErrorMessage>{errors.requirements?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.responsibilities}>
              <FormLabel>Responsibilities</FormLabel>
              <Controller
                name="responsibilities"
                control={control}
                render={({ field }) => (
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Press Enter to add a responsibility"
                  />
                )}
              />
              <FormErrorMessage>{errors.responsibilities?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.qualifications}>
              <FormLabel>Qualifications</FormLabel>
              <Controller
                name="qualifications"
                control={control}
                render={({ field }) => (
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Press Enter to add a qualification"
                  />
                )}
              />
              <FormErrorMessage>{errors.qualifications?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.skills}>
              <FormLabel>Required Skills</FormLabel>
              <Controller
                name="skills"
                control={control}
                render={({ field }) => (
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Press Enter to add a skill"
                  />
                )}
              />
              <FormErrorMessage>{errors.skills?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.benefits}>
              <FormLabel>Benefits (Optional)</FormLabel>
              <Controller
                name="benefits"
                control={control}
                render={({ field }) => (
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Press Enter to add a benefit"
                  />
                )}
              />
              <FormErrorMessage>{errors.benefits?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isInvalid={errors.deadline}>
              <FormLabel>Application Deadline</FormLabel>
              <Input
                {...register('deadline')}
                type="date"
                min={new Date().toISOString().split('T')[0]}
              />
              <FormErrorMessage>{errors.deadline?.message}</FormErrorMessage>
            </FormControl>
          </VStack>
        </Box>

        <Divider />

        {/* Form Actions */}
        <HStack justify="flex-end" spacing={4}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            colorScheme="blue"
            type="submit"
            isLoading={isSubmitting}
          >
            {initialData ? 'Update Job' : 'Post Job'}
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};

export { JobPostingForm };
export default JobPostingForm;