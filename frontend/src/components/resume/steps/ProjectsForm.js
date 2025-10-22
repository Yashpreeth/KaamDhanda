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
  useToast,
  Tag,
  Wrap,
  WrapItem
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon, EditIcon } from '@chakra-ui/icons';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  addProject,
  updateProject,
  removeProject,
  selectCurrentResume
} from '../../../redux/slices/resumeBuilderSlice';

const ProjectsForm = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { projects } = useSelector(selectCurrentResume);
  const [editIndex, setEditIndex] = React.useState(-1);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch
  } = useForm();

  const watchTechnologies = watch('technologies', '');

  const onSubmit = (data) => {
    const formattedData = {
      ...data,
      technologies: data.technologies.split(',').map(tech => tech.trim()),
      highlights: data.highlights
        .split('\n')
        .filter(item => item.trim() !== '')
    };

    if (editIndex === -1) {
      dispatch(addProject(formattedData));
      toast({
        title: 'Project Added',
        status: 'success',
        duration: 2000,
      });
    } else {
      dispatch(updateProject({ index: editIndex, data: formattedData }));
      setEditIndex(-1);
      toast({
        title: 'Project Updated',
        status: 'success',
        duration: 2000,
      });
    }
    reset();
  };

  const handleEdit = (index) => {
    const project = projects[index];
    setEditIndex(index);
    reset({
      ...project,
      technologies: project.technologies.join(', '),
      highlights: project.highlights.join('\n')
    });
  };

  const handleDelete = (index) => {
    dispatch(removeProject(index));
    toast({
      title: 'Project Removed',
      status: 'info',
      duration: 2000,
    });
  };

  return (
    <Box p={4}>
      <Heading size="lg" mb={6}>Projects</Heading>

      {/* Projects List */}
      <VStack spacing={4} align="stretch" mb={8}>
        {projects.map((project, index) => (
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
              <Text fontWeight="bold">{project.name}</Text>
              <Text color="gray.600">{project.role}</Text>
              <Text fontSize="sm">{project.startDate} - {project.endDate}</Text>
              <Wrap spacing={2} mt={2}>
                {project.technologies.map((tech, i) => (
                  <WrapItem key={i}>
                    <Tag size="sm" colorScheme="blue">{tech}</Tag>
                  </WrapItem>
                ))}
              </Wrap>
              <VStack align="stretch" mt={2} spacing={1}>
                {project.highlights.map((highlight, i) => (
                  <Text key={i} fontSize="sm">• {highlight}</Text>
                ))}
              </VStack>
            </Box>
            <Box>
              <IconButton
                icon={<EditIcon />}
                onClick={() => handleEdit(index)}
                mr={2}
                aria-label="Edit project"
              />
              <IconButton
                icon={<DeleteIcon />}
                onClick={() => handleDelete(index)}
                colorScheme="red"
                aria-label="Delete project"
              />
            </Box>
          </Grid>
        ))}
      </VStack>

      {/* Project Form */}
      <Box as="form" onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={4} align="stretch">
          <FormControl isRequired isInvalid={errors.name}>
            <FormLabel>Project Name</FormLabel>
            <Input
              {...register('name', { required: 'Project name is required' })}
              placeholder="Project Name"
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.role}>
            <FormLabel>Your Role</FormLabel>
            <Input
              {...register('role', { required: 'Role is required' })}
              placeholder="e.g., Lead Developer, Project Manager"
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

          <FormControl isRequired isInvalid={errors.technologies}>
            <FormLabel>Technologies Used</FormLabel>
            <Input
              {...register('technologies', { required: 'Technologies are required' })}
              placeholder="e.g., React, Node.js, MongoDB (comma-separated)"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Project URL (Optional)</FormLabel>
            <Input
              {...register('url')}
              placeholder="https://project-url.com"
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.highlights}>
            <FormLabel>Key Highlights</FormLabel>
            <Textarea
              {...register('highlights', {
                required: 'At least one highlight is required',
                validate: value => value.trim() !== ''
              })}
              placeholder="• List your key achievements and contributions
• One per line
• Focus on impact and results
• Include metrics where possible"
              rows={6}
            />
          </FormControl>

          <Button
            type="submit"
            colorScheme="blue"
            leftIcon={<AddIcon />}
          >
            {editIndex === -1 ? 'Add Project' : 'Update Project'}
          </Button>
        </VStack>
      </Box>
    </Box>
  );
};

export default ProjectsForm;