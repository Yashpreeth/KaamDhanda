import React from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  Select,
  useToast
} from '@chakra-ui/react';
import { AddIcon } from '@chakra-ui/icons';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateSkills,
  selectCurrentResume
} from '../../../redux/slices/resumeBuilderSlice';

const skillCategories = [
  'Technical Skills',
  'Soft Skills',
  'Languages',
  'Tools',
  'Frameworks',
  'Methodologies',
  'Other'
];

const SkillsForm = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { skills } = useSelector(selectCurrentResume);
  const [skillsByCategory, setSkillsByCategory] = React.useState(() => {
    const initial = {};
    skillCategories.forEach(category => {
      initial[category] = skills.filter(skill => skill.category === category);
    });
    return initial;
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  const onSubmit = (data) => {
    const newSkill = {
      name: data.skillName,
      category: data.category,
      level: data.proficiency
    };

    const updatedSkillsByCategory = {
      ...skillsByCategory,
      [data.category]: [...(skillsByCategory[data.category] || []), newSkill]
    };

    setSkillsByCategory(updatedSkillsByCategory);

    // Flatten all skills for Redux store
    const allSkills = Object.values(updatedSkillsByCategory).flat();
    dispatch(updateSkills(allSkills));

    toast({
      title: 'Skill Added',
      status: 'success',
      duration: 2000,
    });
    reset();
  };

  const removeSkill = (category, skillName) => {
    const updatedSkillsByCategory = {
      ...skillsByCategory,
      [category]: skillsByCategory[category].filter(skill => skill.name !== skillName)
    };

    setSkillsByCategory(updatedSkillsByCategory);

    // Flatten all skills for Redux store
    const allSkills = Object.values(updatedSkillsByCategory).flat();
    dispatch(updateSkills(allSkills));

    toast({
      title: 'Skill Removed',
      status: 'info',
      duration: 2000,
    });
  };

  return (
    <Box p={4}>
      <Heading size="lg" mb={6}>Skills</Heading>

      {/* Skills Form */}
      <Box as="form" onSubmit={handleSubmit(onSubmit)} mb={8}>
        <VStack spacing={4} align="stretch">
          <FormControl isRequired isInvalid={errors.category}>
            <FormLabel>Skill Category</FormLabel>
            <Select
              {...register('category', { required: 'Category is required' })}
              placeholder="Select category"
            >
              {skillCategories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>
          </FormControl>

          <FormControl isRequired isInvalid={errors.skillName}>
            <FormLabel>Skill Name</FormLabel>
            <Input
              {...register('skillName', { required: 'Skill name is required' })}
              placeholder="e.g., JavaScript, Project Management, Spanish"
            />
          </FormControl>

          <FormControl isRequired isInvalid={errors.proficiency}>
            <FormLabel>Proficiency Level</FormLabel>
            <Select
              {...register('proficiency', { required: 'Proficiency level is required' })}
              placeholder="Select proficiency level"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </Select>
          </FormControl>

          <Button
            type="submit"
            colorScheme="blue"
            leftIcon={<AddIcon />}
          >
            Add Skill
          </Button>
        </VStack>
      </Box>

      {/* Skills Display */}
      {skillCategories.map(category => (
        <Box key={category} mb={6}>
          {skillsByCategory[category]?.length > 0 && (
            <>
              <Heading size="md" mb={3}>{category}</Heading>
              <Wrap spacing={2}>
                {skillsByCategory[category].map((skill, index) => (
                  <WrapItem key={index}>
                    <Tag
                      size="lg"
                      borderRadius="full"
                      variant="solid"
                      colorScheme="blue"
                    >
                      <TagLabel>
                        {skill.name} - {skill.level}
                      </TagLabel>
                      <TagCloseButton
                        onClick={() => removeSkill(category, skill.name)}
                      />
                    </Tag>
                  </WrapItem>
                ))}
              </Wrap>
            </>
          )}
        </Box>
      ))}
    </Box>
  );
};

export default SkillsForm;