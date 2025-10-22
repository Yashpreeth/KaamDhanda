import React from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  Grid,
  IconButton,
  useToast
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon, EditIcon } from '@chakra-ui/icons';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  addEducation,
  updateEducation,
  removeEducation,
  selectCurrentResume
} from '../../../redux/slices/resumeBuilderSlice';

const EducationForm = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { education } = useSelector(selectCurrentResume);
  const [editIndex, setEditIndex] = React.useState(-1);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  const onSubmit = (data) => {
    if (editIndex === -1) {
      dispatch(addEducation(data));
      toast({
        title: 'Education Added',
        status: 'success',
        duration: 2000,
      });
    } else {
      dispatch(updateEducation({ index: editIndex, data }));
      setEditIndex(-1);
      toast({
        title: 'Education Updated',
        status: 'success',
        duration: 2000,
      });
    }
    reset();
  };

  const handleEdit = (index) => {
    setEditIndex(index);
    reset(education[index]);
  };

  const handleDelete = (index) => {
    dispatch(removeEducation(index));
    toast({
      title: 'Education Removed',
      status: 'info',
      duration: 2000,
    });
  };

  return (
    <Box p={4}>
      <Heading size="lg" mb={6}>Education</Heading>

      {/* Education List */}
      <VStack spacing={4} align="stretch" mb={8}>
        {education.map((edu, index) => (
          <Grid
            key={index}
            templateColumns="1fr auto"
            gap={4}
            p={4}
            border="1px"
            borderColor="gray.200"
            borderRadius="md"
          >
            <Box>
              <Text fontWeight="bold">{edu.institution}</Text>
              <Text>{edu.degree} in {edu.fieldOfStudy}</Text>
              <Text fontSize="sm" color="gray.600">
                {edu.startDate} - {edu.endDate}
              </Text>
              {edu.grade && (
                <Text fontSize="sm">Grade: {edu.grade}</Text>
              )}
            </Box>
            <Box>
              <IconButton
                icon={<EditIcon />}
                onClick={() => handleEdit(index)}
                mr={2}
                aria-label="Edit education"
              />
              <IconButton
                icon={<DeleteIcon />}
                onClick={() => handleDelete(index)}
                colorScheme="red"
                aria-label="Delete education"
              />
            </Box>
          </Grid>
        ))}
      </VStack>

      {/* Education Form */}
      <Box as="form" onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={4} align="stretch">
          <FormControl isRequired isInvalid={errors.institution}>
            <FormLabel>Institution</FormLabel>
            <Input
              {...register('institution', { required: 'Institution is required' })}
              placeholder="University/College Name"
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.degree}>
            <FormLabel>Degree</FormLabel>
            <Input
              {...register('degree', { required: 'Degree is required' })}
              placeholder="e.g., Bachelor's, Master's, Ph.D."
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.fieldOfStudy}>
            <FormLabel>Field of Study</FormLabel>
            <Input
              {...register('fieldOfStudy', { required: 'Field of study is required' })}
              placeholder="e.g., Computer Science, Business"
            />
          </FormControl>

          <Grid templateColumns="repeat(2, 1fr)" gap={4}>
            <FormControl isRequired isInvalid={errors.startDate}>
              <FormLabel>Start Date</FormLabel>
              <Input
                {...register('startDate', { required: 'Start date is required' })}
                type="month"
              />
            </FormControl>

            <FormControl isRequired isInvalid={errors.endDate}>
              <FormLabel>End Date</FormLabel>
              <Input
                {...register('endDate', { required: 'End date is required' })}
                type="month"
              />
            </FormControl>
          </Grid>

          <FormControl>
            <FormLabel>Grade/GPA (Optional)</FormLabel>
            <Input
              {...register('grade')}
              placeholder="e.g., 3.8/4.0"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Achievements/Activities (Optional)</FormLabel>
            <Input
              {...register('achievements')}
              placeholder="Notable achievements or activities during your education"
            />
          </FormControl>

          <Button
            type="submit"
            colorScheme="blue"
            leftIcon={<AddIcon />}
          >
            {editIndex === -1 ? 'Add Education' : 'Update Education'}
          </Button>
        </VStack>
      </Box>
    </Box>
  );
};

export default EducationForm;