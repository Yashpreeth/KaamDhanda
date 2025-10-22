import React from 'react';
import {
  Box,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Button,
  Avatar,
  IconButton,
  useToast,
  Divider,
  Grid,
  GridItem,
  Select,
  Text,
  Tag,
  TagLabel,
  TagCloseButton,
  InputGroup,
  InputRightElement
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { EditIcon, AddIcon } from '@chakra-ui/icons';
import { useApiMutation } from '../hooks/useApi';
import { userAPI } from '../services/api';

const UserProfileEdit = ({ profile, onSave, onCancel }) => {
  const toast = useToast();
  const [avatar, setAvatar] = React.useState(null);
  const [skills, setSkills] = React.useState(profile.skills || []);
  const fileInputRef = React.useRef();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      headline: profile.headline,
      email: profile.email,
      phone: profile.phone,
      location: profile.location,
      currentCompany: profile.currentCompany,
      position: profile.position,
      experience: profile.experience,
      education: profile.education,
      bio: profile.bio,
      linkedin: profile.linkedin,
      github: profile.github,
      portfolio: profile.portfolio
    }
  });

  const { execute: updateProfile, loading } = useApiMutation(
    (data) => userAPI.updateProfile(data),
    {
      onSuccess: () => {
        toast({
          title: 'Profile updated successfully',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        onSave();
      },
      onError: (error) => {
        toast({
          title: 'Failed to update profile',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
    }
  };

  const handleSkillAdd = (e) => {
    if (e.key === 'Enter' && e.target.value) {
      const newSkill = e.target.value.trim();
      if (!skills.includes(newSkill)) {
        setSkills([...skills, newSkill]);
      }
      e.target.value = '';
    }
  };

  const handleSkillRemove = (skillToRemove) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    
    if (avatar) {
      formData.append('avatar', avatar);
    }

    // Append all form data
    Object.entries(data).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });

    // Append skills array
    formData.append('skills', JSON.stringify(skills));

    await updateProfile(formData);
  };

  return (
    <Box as="form" onSubmit={handleSubmit(onSubmit)} py={8}>
      <VStack spacing={8} align="stretch" maxW="container.md" mx="auto">
        {/* Avatar Section */}
        <HStack spacing={4} align="center">
          <Avatar
            size="xl"
            src={avatar ? URL.createObjectURL(avatar) : profile.avatar}
            name={`${profile.firstName} ${profile.lastName}`}
          />
          <VStack align="start">
            <Button
              leftIcon={<EditIcon />}
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Change Photo
            </Button>
            <Text fontSize="sm" color="gray.500">
              Recommended: Square image, at least 400x400px
            </Text>
          </VStack>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarChange}
            accept="image/*"
            style={{ display: 'none' }}
          />
        </HStack>

        <Divider />

        {/* Basic Information */}
        <VStack spacing={6} align="stretch">
          <Text fontSize="xl" fontWeight="bold">Basic Information</Text>
          
          <Grid templateColumns="repeat(2, 1fr)" gap={6}>
            <GridItem>
              <FormControl isInvalid={errors.firstName}>
                <FormLabel>First Name</FormLabel>
                <Input
                  {...register('firstName', {
                    required: 'First name is required'
                  })}
                />
                <FormErrorMessage>{errors.firstName?.message}</FormErrorMessage>
              </FormControl>
            </GridItem>

            <GridItem>
              <FormControl isInvalid={errors.lastName}>
                <FormLabel>Last Name</FormLabel>
                <Input
                  {...register('lastName', {
                    required: 'Last name is required'
                  })}
                />
                <FormErrorMessage>{errors.lastName?.message}</FormErrorMessage>
              </FormControl>
            </GridItem>
          </Grid>

          <FormControl isInvalid={errors.headline}>
            <FormLabel>Professional Headline</FormLabel>
            <Input
              {...register('headline', {
                required: 'Headline is required'
              })}
              placeholder="e.g., Senior Software Engineer | React Expert"
            />
            <FormErrorMessage>{errors.headline?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.bio}>
            <FormLabel>Bio</FormLabel>
            <Textarea
              {...register('bio')}
              placeholder="Tell us about yourself"
              rows={4}
            />
            <FormErrorMessage>{errors.bio?.message}</FormErrorMessage>
          </FormControl>
        </VStack>

        <Divider />

        {/* Contact Information */}
        <VStack spacing={6} align="stretch">
          <Text fontSize="xl" fontWeight="bold">Contact Information</Text>
          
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
            />
            <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.phone}>
            <FormLabel>Phone Number</FormLabel>
            <Input
              {...register('phone', {
                pattern: {
                  value: /^[0-9]{10}$/,
                  message: 'Invalid phone number'
                }
              })}
            />
            <FormErrorMessage>{errors.phone?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.location}>
            <FormLabel>Location</FormLabel>
            <Input
              {...register('location')}
              placeholder="City, State"
            />
            <FormErrorMessage>{errors.location?.message}</FormErrorMessage>
          </FormControl>
        </VStack>

        <Divider />

        {/* Professional Information */}
        <VStack spacing={6} align="stretch">
          <Text fontSize="xl" fontWeight="bold">Professional Information</Text>

          <FormControl isInvalid={errors.currentCompany}>
            <FormLabel>Current Company</FormLabel>
            <Input {...register('currentCompany')} />
            <FormErrorMessage>{errors.currentCompany?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.position}>
            <FormLabel>Current Position</FormLabel>
            <Input {...register('position')} />
            <FormErrorMessage>{errors.position?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.experience}>
            <FormLabel>Years of Experience</FormLabel>
            <Input
              type="number"
              {...register('experience')}
              min={0}
            />
            <FormErrorMessage>{errors.experience?.message}</FormErrorMessage>
          </FormControl>

          <FormControl>
            <FormLabel>Skills</FormLabel>
            <InputGroup>
              <Input
                placeholder="Type a skill and press Enter"
                onKeyPress={handleSkillAdd}
              />
              <InputRightElement>
                <IconButton
                  icon={<AddIcon />}
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    const input = document.activeElement;
                    if (input.value) {
                      const newSkill = input.value.trim();
                      if (!skills.includes(newSkill)) {
                        setSkills([...skills, newSkill]);
                      }
                      input.value = '';
                    }
                  }}
                />
              </InputRightElement>
            </InputGroup>
            <Box mt={2}>
              {skills.map((skill) => (
                <Tag
                  key={skill}
                  size="md"
                  borderRadius="full"
                  variant="subtle"
                  colorScheme="blue"
                  m={1}
                >
                  <TagLabel>{skill}</TagLabel>
                  <TagCloseButton onClick={() => handleSkillRemove(skill)} />
                </Tag>
              ))}
            </Box>
          </FormControl>
        </VStack>

        <Divider />

        {/* Social Links */}
        <VStack spacing={6} align="stretch">
          <Text fontSize="xl" fontWeight="bold">Social Links</Text>

          <FormControl isInvalid={errors.linkedin}>
            <FormLabel>LinkedIn Profile</FormLabel>
            <Input
              {...register('linkedin', {
                pattern: {
                  value: /^https:\/\/[a-z]{2,3}\.linkedin\.com\/.*$/,
                  message: 'Invalid LinkedIn URL'
                }
              })}
            />
            <FormErrorMessage>{errors.linkedin?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.github}>
            <FormLabel>GitHub Profile</FormLabel>
            <Input
              {...register('github', {
                pattern: {
                  value: /^https:\/\/github\.com\/.*$/,
                  message: 'Invalid GitHub URL'
                }
              })}
            />
            <FormErrorMessage>{errors.github?.message}</FormErrorMessage>
          </FormControl>

          <FormControl isInvalid={errors.portfolio}>
            <FormLabel>Portfolio Website</FormLabel>
            <Input
              {...register('portfolio', {
                pattern: {
                  value: /^https?:\/\/.+\..+$/,
                  message: 'Invalid URL'
                }
              })}
            />
            <FormErrorMessage>{errors.portfolio?.message}</FormErrorMessage>
          </FormControl>
        </VStack>

        {/* Form Actions */}
        <HStack spacing={4} justify="flex-end">
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            type="submit"
            colorScheme="blue"
            isLoading={isSubmitting || loading}
            loadingText="Saving..."
          >
            Save Changes
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

export default UserProfileEdit;