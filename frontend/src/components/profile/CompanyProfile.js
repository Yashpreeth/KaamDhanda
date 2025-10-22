import React, { useState } from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  SimpleGrid,
  Avatar,
  IconButton,
  Icon,
  useToast,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  Divider,
  InputGroup,
  InputLeftAddon,
  useColorModeValue,
  Image,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  MdEdit,
  MdLocationOn,
  MdPhone,
  MdEmail,
  MdLanguage,
  MdBusinessCenter,
  MdFileUpload,
  MdDelete,
} from 'react-icons/md';
import { useForm } from 'react-hook-form';

const CompanyOverview = ({ company, onEdit }) => {
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  return (
    <Box
      p={6}
      bg={bgColor}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius="lg"
    >
      <VStack spacing={6} align="stretch">
        {/* Header with Logo and Basic Info */}
        <HStack spacing={6}>
          <Box position="relative" w="150px" h="150px">
            <Avatar
              size="2xl"
              name={company.name}
              src={company.logo}
              w="100%"
              h="100%"
            />
            <IconButton
              icon={<MdEdit />}
              size="sm"
              position="absolute"
              bottom={0}
              right={0}
              onClick={() => onEdit('logo')}
            />
          </Box>
          <VStack align="start" flex={1} spacing={2}>
            <Heading size="lg">{company.name}</Heading>
            <HStack>
              <Icon as={MdLocationOn} color="gray.500" />
              <Text color="gray.600">{company.location}</Text>
            </HStack>
            <HStack>
              <Icon as={MdBusinessCenter} color="gray.500" />
              <Text color="gray.600">{company.industry}</Text>
            </HStack>
            <HStack spacing={4}>
              <Badge colorScheme="blue">{company.size} employees</Badge>
              <Badge colorScheme="green">{company.type}</Badge>
            </HStack>
          </VStack>
        </HStack>

        <Divider />

        {/* Company Description */}
        <Box>
          <Heading size="md" mb={4}>About Us</Heading>
          <Text color="gray.600">{company.description}</Text>
        </Box>

        <Divider />

        {/* Contact Information */}
        <Box>
          <Heading size="md" mb={4}>Contact Information</Heading>
          <SimpleGrid columns={2} spacing={4}>
            <HStack>
              <Icon as={MdEmail} color="gray.500" />
              <Text>{company.email}</Text>
            </HStack>
            <HStack>
              <Icon as={MdPhone} color="gray.500" />
              <Text>{company.phone}</Text>
            </HStack>
            <HStack>
              <Icon as={MdLanguage} color="gray.500" />
              <Text>{company.website}</Text>
            </HStack>
            <HStack>
              <Icon as={MdLocationOn} color="gray.500" />
              <Text>{company.address}</Text>
            </HStack>
          </SimpleGrid>
        </Box>
      </VStack>
    </Box>
  );
};

const CompanyEditForm = ({ company, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: company,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={6} align="stretch">
        {/* Basic Information */}
        <Box>
          <Heading size="md" mb={4}>Basic Information</Heading>
          <SimpleGrid columns={2} spacing={4}>
            <FormControl isInvalid={errors.name}>
              <FormLabel>Company Name</FormLabel>
              <Input {...register('name', { required: true })} />
            </FormControl>
            <FormControl isInvalid={errors.industry}>
              <FormLabel>Industry</FormLabel>
              <Input {...register('industry', { required: true })} />
            </FormControl>
            <FormControl isInvalid={errors.type}>
              <FormLabel>Company Type</FormLabel>
              <Input {...register('type', { required: true })} />
            </FormControl>
            <FormControl isInvalid={errors.size}>
              <FormLabel>Company Size</FormLabel>
              <Input {...register('size', { required: true })} />
            </FormControl>
          </SimpleGrid>
        </Box>

        {/* Contact Information */}
        <Box>
          <Heading size="md" mb={4}>Contact Information</Heading>
          <SimpleGrid columns={2} spacing={4}>
            <FormControl isInvalid={errors.email}>
              <FormLabel>Email</FormLabel>
              <Input {...register('email', { required: true })} type="email" />
            </FormControl>
            <FormControl isInvalid={errors.phone}>
              <FormLabel>Phone</FormLabel>
              <Input {...register('phone', { required: true })} />
            </FormControl>
            <FormControl isInvalid={errors.website}>
              <FormLabel>Website</FormLabel>
              <InputGroup>
                <InputLeftAddon>https://</InputLeftAddon>
                <Input {...register('website', { required: true })} />
              </InputGroup>
            </FormControl>
            <FormControl isInvalid={errors.location}>
              <FormLabel>Location</FormLabel>
              <Input {...register('location', { required: true })} />
            </FormControl>
          </SimpleGrid>
        </Box>

        {/* Address */}
        <FormControl isInvalid={errors.address}>
          <FormLabel>Address</FormLabel>
          <Textarea {...register('address', { required: true })} rows={3} />
        </FormControl>

        {/* Description */}
        <FormControl isInvalid={errors.description}>
          <FormLabel>Company Description</FormLabel>
          <Textarea {...register('description', { required: true })} rows={6} />
        </FormControl>

        {/* Social Media */}
        <Box>
          <Heading size="md" mb={4}>Social Media</Heading>
          <SimpleGrid columns={2} spacing={4}>
            <FormControl>
              <FormLabel>LinkedIn</FormLabel>
              <Input {...register('social.linkedin')} />
            </FormControl>
            <FormControl>
              <FormLabel>Twitter</FormLabel>
              <Input {...register('social.twitter')} />
            </FormControl>
            <FormControl>
              <FormLabel>Facebook</FormLabel>
              <Input {...register('social.facebook')} />
            </FormControl>
            <FormControl>
              <FormLabel>Instagram</FormLabel>
              <Input {...register('social.instagram')} />
            </FormControl>
          </SimpleGrid>
        </Box>

        {/* Form Actions */}
        <HStack spacing={4} justify="flex-end">
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            colorScheme="blue"
            type="submit"
            isLoading={isSubmitting}
          >
            Save Changes
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};

const CompanyProfile = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const company = useSelector((state) => state.company.profile);

  const handleEditSubmit = async (data) => {
    try {
      await dispatch(updateCompanyProfile(data)).unwrap();
      setIsEditing(false);
      toast({
        title: 'Profile updated successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update profile',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleLogoUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('logo', file);
      await dispatch(updateCompanyLogo(formData)).unwrap();
      toast({
        title: 'Logo updated successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update logo',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <Container maxW="7xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Header */}
        <HStack justify="space-between">
          <Heading size="lg">Company Profile</Heading>
          {!isEditing && (
            <Button
              leftIcon={<MdEdit />}
              onClick={() => setIsEditing(true)}
            >
              Edit Profile
            </Button>
          )}
        </HStack>

        {/* Main Content */}
        {isEditing ? (
          <CompanyEditForm
            company={company}
            onSubmit={handleEditSubmit}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <CompanyOverview
            company={company}
            onEdit={() => setIsEditing(true)}
          />
        )}
      </VStack>
    </Container>
  );
};

export default CompanyProfile;