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
  useToast,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  Divider,
  useColorModeValue,
  Progress,
  Tag,
  TagLabel,
  TagCloseButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Icon,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  MdEdit,
  MdLocationOn,
  MdPhone,
  MdEmail,
  MdSchool,
  MdWork,
  MdFileUpload,
  MdDelete,
  MdAdd,
  MdMoreVert,
} from 'react-icons/md';
import { useForm, Controller } from 'react-hook-form';
import { format } from 'date-fns';

const ProfileHeader = ({ profile, onEditPhoto }) => {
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
      <HStack spacing={6}>
        <Box position="relative">
          <Avatar
            size="2xl"
            name={profile.name}
            src={profile.photo}
          />
          <IconButton
            icon={<MdEdit />}
            size="sm"
            position="absolute"
            bottom={0}
            right={0}
            onClick={onEditPhoto}
          />
        </Box>
        <VStack align="start" spacing={2} flex={1}>
          <Heading size="lg">{profile.name}</Heading>
          <Text color="gray.600">{profile.title}</Text>
          <HStack>
            <Icon as={MdLocationOn} color="gray.500" />
            <Text color="gray.600">{profile.location}</Text>
          </HStack>
          <HStack spacing={4}>
            <Badge colorScheme="blue">{profile.yearsOfExperience}+ years</Badge>
            <Badge colorScheme="green">Open to work</Badge>
          </HStack>
        </VStack>
      </HStack>
    </Box>
  );
};

const ProfileProgress = ({ progress }) => {
  return (
    <Box p={6} borderWidth="1px" borderRadius="lg">
      <VStack align="stretch" spacing={4}>
        <HStack justify="space-between">
          <Heading size="md">Profile Completion</Heading>
          <Text color="blue.500" fontWeight="bold">
            {progress}%
          </Text>
        </HStack>
        <Progress
          value={progress}
          size="sm"
          colorScheme="blue"
          borderRadius="full"
        />
        {progress < 100 && (
          <Text color="gray.500" fontSize="sm">
            Complete your profile to increase visibility to employers
          </Text>
        )}
      </VStack>
    </Box>
  );
};

const Experience = ({ experiences, onEdit, onDelete, onAdd }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <HStack justify="space-between">
        <Heading size="md">Experience</Heading>
        <Button
          leftIcon={<MdAdd />}
          size="sm"
          onClick={onAdd}
        >
          Add Experience
        </Button>
      </HStack>
      {experiences.map((exp) => (
        <Box
          key={exp.id}
          p={4}
          borderWidth="1px"
          borderRadius="md"
        >
          <HStack justify="space-between" align="start">
            <HStack spacing={4} align="start">
              <Avatar
                size="md"
                name={exp.company}
                src={exp.companyLogo}
              />
              <VStack align="start" spacing={1}>
                <Text fontWeight="bold">{exp.title}</Text>
                <Text color="gray.600">{exp.company}</Text>
                <Text fontSize="sm" color="gray.500">
                  {format(new Date(exp.startDate), 'MMM yyyy')} -{' '}
                  {exp.endDate ? format(new Date(exp.endDate), 'MMM yyyy') : 'Present'}
                </Text>
                <Text color="gray.600">{exp.description}</Text>
              </VStack>
            </HStack>
            <Menu>
              <MenuButton
                as={IconButton}
                icon={<MdMoreVert />}
                variant="ghost"
                size="sm"
              />
              <MenuList>
                <MenuItem
                  icon={<MdEdit />}
                  onClick={() => onEdit(exp.id)}
                >
                  Edit
                </MenuItem>
                <MenuItem
                  icon={<MdDelete />}
                  color="red.500"
                  onClick={() => onDelete(exp.id)}
                >
                  Delete
                </MenuItem>
              </MenuList>
            </Menu>
          </HStack>
        </Box>
      ))}
    </VStack>
  );
};

const Education = ({ education, onEdit, onDelete, onAdd }) => {
  return (
    <VStack align="stretch" spacing={4}>
      <HStack justify="space-between">
        <Heading size="md">Education</Heading>
        <Button
          leftIcon={<MdAdd />}
          size="sm"
          onClick={onAdd}
        >
          Add Education
        </Button>
      </HStack>
      {education.map((edu) => (
        <Box
          key={edu.id}
          p={4}
          borderWidth="1px"
          borderRadius="md"
        >
          <HStack justify="space-between" align="start">
            <HStack spacing={4} align="start">
              <Avatar
                size="md"
                name={edu.institution}
                src={edu.institutionLogo}
              />
              <VStack align="start" spacing={1}>
                <Text fontWeight="bold">{edu.degree}</Text>
                <Text color="gray.600">{edu.institution}</Text>
                <Text fontSize="sm" color="gray.500">
                  {format(new Date(edu.startDate), 'yyyy')} -{' '}
                  {edu.endDate ? format(new Date(edu.endDate), 'yyyy') : 'Present'}
                </Text>
                <Text color="gray.600">{edu.description}</Text>
              </VStack>
            </HStack>
            <Menu>
              <MenuButton
                as={IconButton}
                icon={<MdMoreVert />}
                variant="ghost"
                size="sm"
              />
              <MenuList>
                <MenuItem
                  icon={<MdEdit />}
                  onClick={() => onEdit(edu.id)}
                >
                  Edit
                </MenuItem>
                <MenuItem
                  icon={<MdDelete />}
                  color="red.500"
                  onClick={() => onDelete(edu.id)}
                >
                  Delete
                </MenuItem>
              </MenuList>
            </Menu>
          </HStack>
        </Box>
      ))}
    </VStack>
  );
};

const Skills = ({ skills, onAdd, onDelete }) => {
  const [newSkill, setNewSkill] = useState('');

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      onAdd(newSkill.trim());
      setNewSkill('');
    }
  };

  return (
    <VStack align="stretch" spacing={4}>
      <Heading size="md">Skills</Heading>
      <HStack>
        <Input
          placeholder="Add a skill..."
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
        />
        <Button onClick={handleAddSkill}>Add</Button>
      </HStack>
      <Box>
        {skills.map((skill) => (
          <Tag
            key={skill}
            size="lg"
            m={1}
            borderRadius="full"
          >
            <TagLabel>{skill}</TagLabel>
            <TagCloseButton onClick={() => onDelete(skill)} />
          </Tag>
        ))}
      </Box>
    </VStack>
  );
};

const CandidateProfile = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(0);
  const profile = useSelector((state) => state.candidate.profile);

  const handlePhotoUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('photo', file);
      await dispatch(updateCandidatePhoto(formData)).unwrap();
      toast({
        title: 'Photo updated successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update photo',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleUpdateProfile = async (data) => {
    try {
      await dispatch(updateCandidateProfile(data)).unwrap();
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

  return (
    <Container maxW="7xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Profile Header */}
        <ProfileHeader
          profile={profile}
          onEditPhoto={handlePhotoUpload}
        />

        {/* Progress Bar */}
        <ProfileProgress progress={profile.completionPercentage} />

        {/* Main Content */}
        <Tabs
          index={activeTab}
          onChange={setActiveTab}
          variant="enclosed"
        >
          <TabList>
            <Tab>About</Tab>
            <Tab>Experience</Tab>
            <Tab>Education</Tab>
            <Tab>Skills</Tab>
          </TabList>

          <TabPanels>
            <TabPanel>
              <VStack align="stretch" spacing={6}>
                {/* About Section */}
                <Box>
                  <Heading size="md" mb={4}>About</Heading>
                  <Text color="gray.600">{profile.about}</Text>
                </Box>

                {/* Contact Information */}
                <Box>
                  <Heading size="md" mb={4}>Contact Information</Heading>
                  <SimpleGrid columns={2} spacing={4}>
                    <HStack>
                      <Icon as={MdEmail} color="gray.500" />
                      <Text>{profile.email}</Text>
                    </HStack>
                    <HStack>
                      <Icon as={MdPhone} color="gray.500" />
                      <Text>{profile.phone}</Text>
                    </HStack>
                    <HStack>
                      <Icon as={MdLocationOn} color="gray.500" />
                      <Text>{profile.location}</Text>
                    </HStack>
                  </SimpleGrid>
                </Box>
              </VStack>
            </TabPanel>

            <TabPanel>
              <Experience
                experiences={profile.experiences}
                onEdit={(id) => {/* Handle edit */}}
                onDelete={(id) => {/* Handle delete */}}
                onAdd={() => {/* Handle add */}}
              />
            </TabPanel>

            <TabPanel>
              <Education
                education={profile.education}
                onEdit={(id) => {/* Handle edit */}}
                onDelete={(id) => {/* Handle delete */}}
                onAdd={() => {/* Handle add */}}
              />
            </TabPanel>

            <TabPanel>
              <Skills
                skills={profile.skills}
                onAdd={(skill) => {/* Handle add */}}
                onDelete={(skill) => {/* Handle delete */}}
              />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>
    </Container>
  );
};

export default CandidateProfile;