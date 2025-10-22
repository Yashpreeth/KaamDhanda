import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Button,
  useToast,
  FormErrorMessage,
  Select,
  HStack,
  Text,
  Box,
  useColorModeValue,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { applyForJob } from '../../redux/slices/jobDetailsSlice';

const JobApplicationForm = ({ jobId, onSuccess }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const bgColor = useColorModeValue('white', 'gray.700');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      await dispatch(applyForJob({ jobId, ...data })).unwrap();
      toast({
        title: 'Application submitted successfully',
        status: 'success',
        duration: 3000,
      });
      if (onSuccess) onSuccess();
    } catch (error) {
      toast({
        title: 'Failed to submit application',
        description: error,
        status: 'error',
        duration: 5000,
      });
    }
  };

  return (
    <Box bg={bgColor} p={6} borderRadius="md">
      <form onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={4} align="stretch">
          <FormControl isInvalid={errors.resumeType}>
            <FormLabel>Resume Option</FormLabel>
            <Select
              {...register('resumeType', { required: 'Please select a resume option' })}
            >
              <option value="upload">Upload New Resume</option>
              <option value="existing">Use Existing Resume</option>
            </Select>
            <FormErrorMessage>
              {errors.resumeType && errors.resumeType.message}
            </FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.coverLetter}>
            <FormLabel>Cover Letter</FormLabel>
            <Textarea
              {...register('coverLetter', {
                required: 'Cover letter is required',
                minLength: {
                  value: 100,
                  message: 'Cover letter must be at least 100 characters',
                },
              })}
              placeholder="Write your cover letter here..."
              rows={6}
            />
            <FormErrorMessage>
              {errors.coverLetter && errors.coverLetter.message}
            </FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.expectedSalary}>
            <FormLabel>Expected Salary (Annual)</FormLabel>
            <Input
              type="number"
              {...register('expectedSalary', {
                required: 'Expected salary is required',
                min: {
                  value: 0,
                  message: 'Salary must be greater than 0',
                },
              })}
              placeholder="Enter expected annual salary"
            />
            <FormErrorMessage>
              {errors.expectedSalary && errors.expectedSalary.message}
            </FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.noticePeriod}>
            <FormLabel>Notice Period (in days)</FormLabel>
            <Input
              type="number"
              {...register('noticePeriod', {
                required: 'Notice period is required',
                min: {
                  value: 0,
                  message: 'Notice period must be 0 or more days',
                },
              })}
              placeholder="Enter notice period in days"
            />
            <FormErrorMessage>
              {errors.noticePeriod && errors.noticePeriod.message}
            </FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.questions}>
            <FormLabel>Additional Information</FormLabel>
            <Textarea
              {...register('questions')}
              placeholder="Any additional information you'd like to share..."
              rows={4}
            />
            <FormErrorMessage>
              {errors.questions && errors.questions.message}
            </FormErrorMessage>
          </FormControl>

          <HStack justify="space-between" pt={4}>
            <Text fontSize="sm" color="gray.500">
              * Required fields
            </Text>
            <Button
              colorScheme="blue"
              isLoading={isSubmitting}
              type="submit"
              size="lg"
            >
              Submit Application
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  );
};

export default JobApplicationForm;