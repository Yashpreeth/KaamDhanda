import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Button,
  Select,
  Box,
  Text,
  RadioGroup,
  Radio,
  Stack,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  SliderMark,
  useToast,
  HStack,
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { addInterviewFeedback } from '../../redux/slices/interviewsSlice';

const EVALUATION_CRITERIA = [
  'Technical Skills',
  'Problem Solving',
  'Communication',
  'Cultural Fit',
  'Experience'
];

const DECISION_OPTIONS = [
  'Strong Hire',
  'Hire',
  'Maybe',
  'No Hire',
  'Strong No Hire'
];

const InterviewFeedback = ({ interviewId, onSuccess }) => {
  const dispatch = useDispatch();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      ratings: EVALUATION_CRITERIA.reduce((acc, criteria) => ({
        ...acc,
        [criteria.toLowerCase().replace(/\s+/g, '_')]: 3
      }), {}),
      decision: '',
      summary: '',
      strengths: '',
      weaknesses: '',
      notes: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      await dispatch(addInterviewFeedback({
        interviewId,
        feedback: data
      })).unwrap();

      toast({
        title: 'Feedback submitted successfully',
        status: 'success',
        duration: 3000,
      });

      if (onSuccess) onSuccess();
    } catch (error) {
      toast({
        title: 'Failed to submit feedback',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  return (
    <Box as="form" onSubmit={handleSubmit(onSubmit)} width="100%">
      <VStack spacing={6} align="stretch">
        {/* Ratings */}
        <Box>
          <Text fontSize="lg" fontWeight="medium" mb={4}>
            Candidate Evaluation
          </Text>
          {EVALUATION_CRITERIA.map((criteria) => (
            <FormControl
              key={criteria}
              mb={4}
              isInvalid={errors.ratings?.[criteria.toLowerCase().replace(/\s+/g, '_')]}
            >
              <FormLabel>{criteria}</FormLabel>
              <Controller
                name={`ratings.${criteria.toLowerCase().replace(/\s+/g, '_')}`}
                control={control}
                rules={{ required: 'Rating is required' }}
                render={({ field: { value, onChange } }) => (
                  <HStack spacing={4} align="center">
                    <Slider
                      value={value}
                      onChange={onChange}
                      min={1}
                      max={5}
                      step={1}
                      flex="1"
                    >
                      <SliderMark value={1}>Poor</SliderMark>
                      <SliderMark value={3}>Average</SliderMark>
                      <SliderMark value={5}>Excellent</SliderMark>
                      <SliderTrack>
                        <SliderFilledTrack />
                      </SliderTrack>
                      <SliderThumb />
                    </Slider>
                    <Text width="40px" textAlign="center">
                      {value}/5
                    </Text>
                  </HStack>
                )}
              />
              <FormErrorMessage>
                {errors.ratings?.[criteria.toLowerCase().replace(/\s+/g, '_')]?.message}
              </FormErrorMessage>
            </FormControl>
          ))}
        </Box>

        {/* Hiring Decision */}
        <FormControl isRequired isInvalid={errors.decision}>
          <FormLabel>Hiring Decision</FormLabel>
          <Controller
            name="decision"
            control={control}
            rules={{ required: 'Please make a hiring decision' }}
            render={({ field }) => (
              <RadioGroup {...field}>
                <Stack direction="row" spacing={4} wrap="wrap">
                  {DECISION_OPTIONS.map((option) => (
                    <Radio key={option} value={option}>
                      {option}
                    </Radio>
                  ))}
                </Stack>
              </RadioGroup>
            )}
          />
          <FormErrorMessage>{errors.decision?.message}</FormErrorMessage>
        </FormControl>

        {/* Summary */}
        <FormControl isRequired isInvalid={errors.summary}>
          <FormLabel>Overall Summary</FormLabel>
          <Textarea
            {...register('summary', {
              required: 'Summary is required',
              minLength: {
                value: 100,
                message: 'Summary should be at least 100 characters'
              }
            })}
            placeholder="Provide a comprehensive summary of the interview"
            rows={4}
          />
          <FormErrorMessage>{errors.summary?.message}</FormErrorMessage>
        </FormControl>

        {/* Strengths */}
        <FormControl isRequired isInvalid={errors.strengths}>
          <FormLabel>Key Strengths</FormLabel>
          <Textarea
            {...register('strengths', {
              required: 'Please list key strengths',
              minLength: {
                value: 50,
                message: 'Please provide more detailed strengths'
              }
            })}
            placeholder="List the candidate's key strengths"
            rows={3}
          />
          <FormErrorMessage>{errors.strengths?.message}</FormErrorMessage>
        </FormControl>

        {/* Areas for Improvement */}
        <FormControl isRequired isInvalid={errors.weaknesses}>
          <FormLabel>Areas for Improvement</FormLabel>
          <Textarea
            {...register('weaknesses', {
              required: 'Please list areas for improvement',
              minLength: {
                value: 50,
                message: 'Please provide more detailed areas for improvement'
              }
            })}
            placeholder="List areas where the candidate could improve"
            rows={3}
          />
          <FormErrorMessage>{errors.weaknesses?.message}</FormErrorMessage>
        </FormControl>

        {/* Additional Notes */}
        <FormControl>
          <FormLabel>Additional Notes</FormLabel>
          <Textarea
            {...register('notes')}
            placeholder="Any additional observations or comments (optional)"
            rows={3}
          />
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting}
        >
          Submit Feedback
        </Button>
      </VStack>
    </Box>
  );
};

export default InterviewFeedback;