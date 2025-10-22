import React, { useState } from 'react';
import {
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Select,
  Button,
  useToast,
  Box,
  Text,
  Radio,
  RadioGroup,
  Stack,
  Textarea,
  Switch,
  Badge,
  Divider,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
} from '@chakra-ui/react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { scheduleInterview, updateInterview } from '../../redux/slices/interviewsSlice';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { addDays, setHours, setMinutes, format } from 'date-fns';

const INTERVIEW_TYPES = [
  'Technical',
  'HR',
  'System Design',
  'Behavioral',
  'Coding',
  'Culture Fit',
  'Team Fit'
];

const INTERVIEW_MODES = [
  'Video Call',
  'Phone Call',
  'In-Person',
  'Take-Home Assignment'
];

const InterviewScheduleForm = ({ applicationId, existingInterview = null, onSuccess }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [isAssignment, setIsAssignment] = useState(
    existingInterview?.mode === 'Take-Home Assignment'
  );

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm({
    defaultValues: existingInterview || {
      type: '',
      mode: '',
      scheduledAt: null,
      duration: 60,
      participants: [],
      location: '',
      description: '',
      requirements: '',
      isFlexible: false,
      alternativeDates: [],
      assignment: {
        deadline: null,
        description: '',
        requirements: '',
        submissionLink: ''
      }
    }
  });

  const handleModeChange = (mode) => {
    setIsAssignment(mode === 'Take-Home Assignment');
  };

  const onSubmit = async (data) => {
    try {
      const action = existingInterview
        ? updateInterview({
            interviewId: existingInterview.id,
            updateData: data
          })
        : scheduleInterview({
            applicationId,
            interviewData: data
          });

      await dispatch(action).unwrap();

      toast({
        title: `Interview ${existingInterview ? 'updated' : 'scheduled'} successfully`,
        status: 'success',
        duration: 3000,
      });

      if (onSuccess) onSuccess();
      if (!existingInterview) reset();
    } catch (error) {
      toast({
        title: `Failed to ${existingInterview ? 'update' : 'schedule'} interview`,
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const watchMode = watch('mode');

  return (
    <Box as="form" onSubmit={handleSubmit(onSubmit)} width="100%">
      <VStack spacing={6} align="stretch">
        <HStack spacing={4}>
          <FormControl isRequired isInvalid={errors.type}>
            <FormLabel>Interview Type</FormLabel>
            <Select
              {...register('type', {
                required: 'Interview type is required'
              })}
              placeholder="Select interview type"
            >
              {INTERVIEW_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
            <FormErrorMessage>{errors.type?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isRequired isInvalid={errors.mode}>
            <FormLabel>Interview Mode</FormLabel>
            <Select
              {...register('mode', {
                required: 'Interview mode is required'
              })}
              placeholder="Select interview mode"
              onChange={(e) => handleModeChange(e.target.value)}
            >
              {INTERVIEW_MODES.map((mode) => (
                <option key={mode} value={mode}>{mode}</option>
              ))}
            </Select>
            <FormErrorMessage>{errors.mode?.message}</FormErrorMessage>
          </FormControl>
        </HStack>

        {!isAssignment && (
          <>
            <HStack spacing={4}>
              <FormControl isRequired isInvalid={errors.scheduledAt}>
                <FormLabel>Date & Time</FormLabel>
                <Controller
                  name="scheduledAt"
                  control={control}
                  rules={{ required: 'Please select a date and time' }}
                  render={({ field }) => (
                    <DatePicker
                      selected={field.value}
                      onChange={(date) => field.onChange(date)}
                      showTimeSelect
                      timeFormat="HH:mm"
                      timeIntervals={15}
                      dateFormat="MMMM d, yyyy h:mm aa"
                      minDate={new Date()}
                      maxDate={addDays(new Date(), 30)}
                      customInput={<Input />}
                    />
                  )}
                />
                <FormErrorMessage>{errors.scheduledAt?.message}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={errors.duration}>
                <FormLabel>Duration (minutes)</FormLabel>
                <NumberInput
                  min={15}
                  max={180}
                  step={15}
                  defaultValue={60}
                  {...register('duration', {
                    required: 'Duration is required',
                    min: {
                      value: 15,
                      message: 'Minimum duration is 15 minutes'
                    },
                    max: {
                      value: 180,
                      message: 'Maximum duration is 180 minutes'
                    }
                  })}
                >
                  <NumberInputField />
                  <NumberInputStepper>
                    <NumberIncrementStepper />
                    <NumberDecrementStepper />
                  </NumberInputStepper>
                </NumberInput>
                <FormErrorMessage>{errors.duration?.message}</FormErrorMessage>
              </FormControl>
            </HStack>

            <FormControl isRequired={watchMode === 'In-Person'} isInvalid={errors.location}>
              <FormLabel>Location/Meeting Link</FormLabel>
              <Input
                {...register('location', {
                  required: watchMode === 'In-Person' ? 'Location is required' : false
                })}
                placeholder={watchMode === 'In-Person' ? 'Enter address' : 'Enter meeting link (optional)'}
              />
              <FormErrorMessage>{errors.location?.message}</FormErrorMessage>
            </FormControl>

            <FormControl>
              <FormLabel>Alternative Dates</FormLabel>
              <Controller
                name="alternativeDates"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    selected={null}
                    onChange={(dates) => field.onChange(dates)}
                    showTimeSelect
                    timeFormat="HH:mm"
                    timeIntervals={15}
                    dateFormat="MMMM d, yyyy h:mm aa"
                    minDate={new Date()}
                    maxDate={addDays(new Date(), 30)}
                    placeholderText="Select alternative dates"
                    isClearable
                    customInput={<Input />}
                    multiple
                  />
                )}
              />
            </FormControl>
          </>
        )}

        {isAssignment && (
          <VStack spacing={4}>
            <FormControl isRequired isInvalid={errors.assignment?.deadline}>
              <FormLabel>Assignment Deadline</FormLabel>
              <Controller
                name="assignment.deadline"
                control={control}
                rules={{ required: 'Please set a deadline' }}
                render={({ field }) => (
                  <DatePicker
                    selected={field.value}
                    onChange={(date) => field.onChange(date)}
                    showTimeSelect
                    timeFormat="HH:mm"
                    timeIntervals={15}
                    dateFormat="MMMM d, yyyy h:mm aa"
                    minDate={addDays(new Date(), 1)}
                    maxDate={addDays(new Date(), 14)}
                    customInput={<Input />}
                  />
                )}
              />
              <FormErrorMessage>{errors.assignment?.deadline?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isRequired isInvalid={errors.assignment?.description}>
              <FormLabel>Assignment Description</FormLabel>
              <Textarea
                {...register('assignment.description', {
                  required: 'Assignment description is required'
                })}
                placeholder="Describe the assignment requirements"
                rows={4}
              />
              <FormErrorMessage>{errors.assignment?.description?.message}</FormErrorMessage>
            </FormControl>

            <FormControl isRequired isInvalid={errors.assignment?.submissionLink}>
              <FormLabel>Submission Link/Instructions</FormLabel>
              <Input
                {...register('assignment.submissionLink', {
                  required: 'Submission instructions are required'
                })}
                placeholder="Enter submission link or instructions"
              />
              <FormErrorMessage>{errors.assignment?.submissionLink?.message}</FormErrorMessage>
            </FormControl>
          </VStack>
        )}

        <Divider />

        <FormControl isRequired isInvalid={errors.participants}>
          <FormLabel>Interviewers</FormLabel>
          <Controller
            name="participants"
            control={control}
            rules={{ required: 'At least one interviewer is required' }}
            render={({ field }) => (
              <Select
                {...field}
                placeholder="Select interviewers"
                isMulti
                options={[]} // This should be populated with actual interviewers from your system
              />
            )}
          />
          <FormErrorMessage>{errors.participants?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isRequired isInvalid={errors.description}>
          <FormLabel>Interview Description</FormLabel>
          <Textarea
            {...register('description', {
              required: 'Description is required',
              minLength: {
                value: 50,
                message: 'Description should be at least 50 characters'
              }
            })}
            placeholder="Provide details about the interview"
            rows={4}
          />
          <FormErrorMessage>{errors.description?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isRequired isInvalid={errors.requirements}>
          <FormLabel>Requirements & Preparation</FormLabel>
          <Textarea
            {...register('requirements', {
              required: 'Requirements are required'
            })}
            placeholder="List any requirements or preparation needed"
            rows={3}
          />
          <FormErrorMessage>{errors.requirements?.message}</FormErrorMessage>
        </FormControl>

        <FormControl display="flex" alignItems="center">
          <FormLabel mb="0">
            Flexible Schedule
          </FormLabel>
          <Switch
            {...register('isFlexible')}
          />
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          size="lg"
          isLoading={isSubmitting}
        >
          {existingInterview ? 'Update Interview' : 'Schedule Interview'}
        </Button>
      </VStack>
    </Box>
  );
};

export default InterviewScheduleForm;