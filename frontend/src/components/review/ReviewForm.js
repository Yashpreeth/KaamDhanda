import React from 'react';
import {
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Button,
  Text,
  Box,
  useToast,
  Radio,
  RadioGroup,
  Stack,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  SliderMark,
  Tooltip,
  Checkbox,
  Divider,
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { submitReview, updateReview } from '../../redux/slices/companyReviewsSlice';

const RATING_LABELS = {
  workLifeBalance: 'Work-Life Balance',
  compensation: 'Salary & Benefits',
  jobSecurity: 'Job Security',
  management: 'Management',
  culture: 'Company Culture'
};

const ReviewForm = ({ companyId, existingReview = null, onSuccess }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset
  } = useForm({
    defaultValues: existingReview || {
      title: '',
      pros: '',
      cons: '',
      advice: '',
      ratings: {
        workLifeBalance: 3,
        compensation: 3,
        jobSecurity: 3,
        management: 3,
        culture: 3
      },
      employmentStatus: 'current',
      isAnonymous: false,
      jobTitle: '',
      location: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      const action = existingReview
        ? updateReview({ companyId, reviewId: existingReview.id, reviewData: data })
        : submitReview({ companyId, reviewData: data });
      
      await dispatch(action).unwrap();
      
      toast({
        title: `Review ${existingReview ? 'updated' : 'submitted'} successfully`,
        status: 'success',
        duration: 3000,
      });
      
      if (onSuccess) onSuccess();
      if (!existingReview) reset();
    } catch (error) {
      toast({
        title: `Failed to ${existingReview ? 'update' : 'submit'} review`,
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  return (
    <Box as="form" onSubmit={handleSubmit(onSubmit)} width="100%">
      <VStack spacing={6} align="stretch">
        {/* Basic Information */}
        <FormControl isInvalid={errors.title}>
          <FormLabel>Review Title</FormLabel>
          <Input
            {...register('title', {
              required: 'Title is required',
              minLength: {
                value: 10,
                message: 'Title should be at least 10 characters'
              }
            })}
            placeholder="Summarize your experience"
          />
          <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
        </FormControl>

        {/* Ratings */}
        <Box>
          <Text fontSize="lg" fontWeight="medium" mb={4}>
            Rate Your Experience
          </Text>
          {Object.entries(RATING_LABELS).map(([key, label]) => (
            <Controller
              key={key}
              name={`ratings.${key}`}
              control={control}
              rules={{ required: true }}
              render={({ field: { value, onChange } }) => (
                <FormControl mb={4}>
                  <FormLabel>{label}</FormLabel>
                  <Slider
                    value={value}
                    onChange={onChange}
                    min={1}
                    max={5}
                    step={1}
                  >
                    <SliderMark value={1} mt={2} fontSize="sm">
                      Poor
                    </SliderMark>
                    <SliderMark value={3} mt={2} fontSize="sm">
                      Average
                    </SliderMark>
                    <SliderMark value={5} mt={2} fontSize="sm">
                      Excellent
                    </SliderMark>
                    <SliderTrack>
                      <SliderFilledTrack />
                    </SliderTrack>
                    <SliderThumb boxSize={6} />
                  </Slider>
                </FormControl>
              )}
            />
          ))}
        </Box>

        <Divider />

        {/* Detailed Review */}
        <FormControl isInvalid={errors.pros}>
          <FormLabel>Pros</FormLabel>
          <Textarea
            {...register('pros', {
              required: 'Please share some pros',
              minLength: {
                value: 50,
                message: 'Please provide at least 50 characters'
              }
            })}
            placeholder="What did you like about working here?"
            rows={4}
          />
          <FormErrorMessage>{errors.pros?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.cons}>
          <FormLabel>Cons</FormLabel>
          <Textarea
            {...register('cons', {
              required: 'Please share some cons',
              minLength: {
                value: 50,
                message: 'Please provide at least 50 characters'
              }
            })}
            placeholder="What did you dislike about working here?"
            rows={4}
          />
          <FormErrorMessage>{errors.cons?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.advice}>
          <FormLabel>Advice to Management</FormLabel>
          <Textarea
            {...register('advice')}
            placeholder="What suggestions do you have for the company? (Optional)"
            rows={3}
          />
          <FormErrorMessage>{errors.advice?.message}</FormErrorMessage>
        </FormControl>

        <Divider />

        {/* Employment Details */}
        <Controller
          name="employmentStatus"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <FormControl isInvalid={errors.employmentStatus}>
              <FormLabel>Employment Status</FormLabel>
              <RadioGroup {...field}>
                <Stack direction="row" spacing={4}>
                  <Radio value="current">Current Employee</Radio>
                  <Radio value="former">Former Employee</Radio>
                  <Radio value="intern">Intern</Radio>
                </Stack>
              </RadioGroup>
            </FormControl>
          )}
        />

        <HStack spacing={4}>
          <FormControl isInvalid={errors.jobTitle}>
            <FormLabel>Job Title</FormLabel>
            <Input
              {...register('jobTitle', {
                required: 'Job title is required'
              })}
              placeholder="Your position at the company"
            />
            <FormErrorMessage>{errors.jobTitle?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.location}>
            <FormLabel>Location</FormLabel>
            <Input
              {...register('location', {
                required: 'Location is required'
              })}
              placeholder="City, State"
            />
            <FormErrorMessage>{errors.location?.message}</FormErrorMessage>
          </FormControl>
        </HStack>

        <FormControl>
          <Controller
            name="isAnonymous"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Checkbox
                isChecked={value}
                onChange={(e) => onChange(e.target.checked)}
              >
                Post anonymously
              </Checkbox>
            )}
          />
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting}
        >
          {existingReview ? 'Update Review' : 'Submit Review'}
        </Button>
      </VStack>
    </Box>
  );
};

export default ReviewForm;