import React from 'react';
import {
  Box,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  VStack,
  Heading,
  useToast
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateBasicInfo,
  selectCurrentResume
} from '../../../redux/slices/resumeBuilderSlice';

const BasicInfoForm = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const currentResume = useSelector(selectCurrentResume);
  const { basics } = currentResume;

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: basics
  });

  const onSubmit = (data) => {
    dispatch(updateBasicInfo(data));
    toast({
      title: 'Success',
      description: 'Basic information updated successfully',
      status: 'success',
      duration: 2000,
      isClosable: true
    });
  };

  return (
    <Box as="form" onChange={handleSubmit(onSubmit)} p={4}>
      <Heading size="lg" mb={6}>Basic Information</Heading>
      <VStack spacing={4} align="stretch">
        <FormControl isInvalid={errors.name}>
          <FormLabel>Full Name</FormLabel>
          <Input
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' }
            })}
            placeholder="John Doe"
          />
        </FormControl>

        <FormControl isInvalid={errors.email}>
          <FormLabel>Email</FormLabel>
          <Input
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })}
            type="email"
            placeholder="john.doe@example.com"
          />
        </FormControl>

        <FormControl isInvalid={errors.phone}>
          <FormLabel>Phone Number</FormLabel>
          <Input
            {...register('phone', {
              required: 'Phone number is required',
              pattern: {
                value: /^\+?[\d\s-]+$/,
                message: 'Invalid phone number'
              }
            })}
            placeholder="+1 (555) 123-4567"
          />
        </FormControl>

        <FormControl isInvalid={errors.location}>
          <FormLabel>Location</FormLabel>
          <Input
            {...register('location', {
              required: 'Location is required'
            })}
            placeholder="City, State, Country"
          />
        </FormControl>

        <FormControl>
          <FormLabel>Website/Portfolio (Optional)</FormLabel>
          <Input
            {...register('website')}
            placeholder="https://yourportfolio.com"
          />
        </FormControl>

        <FormControl isInvalid={errors.summary}>
          <FormLabel>Professional Summary</FormLabel>
          <Textarea
            {...register('summary', {
              required: 'Professional summary is required',
              minLength: {
                value: 100,
                message: 'Summary should be at least 100 characters'
              },
              maxLength: {
                value: 2000,
                message: 'Summary should not exceed 2000 characters'
              }
            })}
            placeholder="Write a brief professional summary highlighting your key qualifications, experience, and career objectives..."
            rows={6}
          />
        </FormControl>
      </VStack>
    </Box>
  );
};

export default BasicInfoForm;