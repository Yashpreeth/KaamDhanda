import React from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  VStack,
  Heading,
  Text,
  Grid,
  IconButton,
  Switch,
  useToast
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon, EditIcon } from '@chakra-ui/icons';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  addExperience,
  updateExperience,
  removeExperience,
  selectCurrentResume
} from '../../../redux/slices/resumeBuilderSlice';

const ExperienceForm = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { experience } = useSelector(selectCurrentResume);
  const [editIndex, setEditIndex] = React.useState(-1);
  const [isCurrentJob, setIsCurrentJob] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch
  } = useForm();

  React.useEffect(() => {
    if (isCurrentJob) {
      setValue('endDate', 'Present');
    } else {
      setValue('endDate', '');
    }
  }, [isCurrentJob, setValue]);

  const onSubmit = (data) => {
    const formattedData = {
      ...data,
      achievements: data.achievements
        .split('\n')
        .filter(item => item.trim() !== '')
    };

    if (editIndex === -1) {
      dispatch(addExperience(formattedData));
      toast({
        title: 'Experience Added',
        status: 'success',
        duration: 2000,
      });
    } else {
      dispatch(updateExperience({ index: editIndex, data: formattedData }));
      setEditIndex(-1);
      toast({
        title: 'Experience Updated',
        status: 'success',
        duration: 2000,
      });
    }
    reset();
    setIsCurrentJob(false);
  };

  const handleEdit = (index) => {
    const exp = experience[index];
    setEditIndex(index);
    setIsCurrentJob(exp.endDate === 'Present');
    reset({
      ...exp,
      achievements: exp.achievements.join('\n')
    });
  };

  const handleDelete = (index) => {
    dispatch(removeExperience(index));
    toast({
      title: 'Experience Removed',
      status: 'info',
      duration: 2000,
    });
  };

  return (
    <Box p={4}>
      <Heading size="lg" mb={6}>Work Experience</Heading>

      {/* Experience List */}
      <VStack spacing={4} align="stretch" mb={8}>
        {experience.map((exp, index) => (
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
              <Text fontWeight="bold">{exp.position}</Text>
              <Text>{exp.company}</Text>
              <Text fontSize="sm" color="gray.600">
                {exp.startDate} - {exp.endDate}
              </Text>
              <Text fontSize="sm">{exp.location}</Text>
              <VStack align="stretch" mt={2} spacing={1}>
                {exp.achievements.map((achievement, i) => (
                  <Text key={i} fontSize="sm">• {achievement}</Text>
                ))}
              </VStack>
            </Box>
            <Box>
              <IconButton
                icon={<EditIcon />}
                onClick={() => handleEdit(index)}
                mr={2}
                aria-label="Edit experience"
              />
              <IconButton
                icon={<DeleteIcon />}
                onClick={() => handleDelete(index)}
                colorScheme="red"
                aria-label="Delete experience"
              />
            </Box>
          </Grid>
        ))}
      </VStack>

      {/* Experience Form */}
      <Box as="form" onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={4} align="stretch">
          <FormControl isRequired isInvalid={errors.position}>
            <FormLabel>Position/Title</FormLabel>
            <Input
              {...register('position', { required: 'Position is required' })}
              placeholder="e.g., Software Engineer"
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.company}>
            <FormLabel>Company</FormLabel>
            <Input
              {...register('company', { required: 'Company is required' })}
              placeholder="Company Name"
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.location}>
            <FormLabel>Location</FormLabel>
            <Input
              {...register('location', { required: 'Location is required' })}
              placeholder="City, Country"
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
                {...register('endDate', {
                  required: 'End date is required',
                  validate: value => !isCurrentJob || value === 'Present'
                })}
                type="month"
                disabled={isCurrentJob}
              />
            </FormControl>
          </Grid>

          <FormControl display="flex" alignItems="center">
            <FormLabel mb="0">
              Current Job
            </FormLabel>
            <Switch
              isChecked={isCurrentJob}
              onChange={(e) => setIsCurrentJob(e.target.checked)}
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.achievements}>
            <FormLabel>Key Achievements & Responsibilities</FormLabel>
            <Textarea
              {...register('achievements', {
                required: 'At least one achievement is required',
                validate: value => value.trim() !== ''
              })}
              placeholder="• List your achievements and responsibilities
• One per line
• Start each with an action verb
• Quantify results where possible"
              rows={6}
            />
          </FormControl>

          <Button
            type="submit"
            colorScheme="blue"
            leftIcon={<AddIcon />}
          >
            {editIndex === -1 ? 'Add Experience' : 'Update Experience'}
          </Button>
        </VStack>
      </Box>
    </Box>
  );
};

export default ExperienceForm;