import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Container,
  Heading,
  Text,
  FormControl,
  FormLabel,
  Switch,
  Select,
  Divider,
  Button,
  useToast,
  useColorModeValue,
  Icon,
  Alert,
  AlertIcon,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import {
  FaBell,
  FaEnvelope,
  FaMobile,
  FaClock,
} from 'react-icons/fa';
import {
  updateNotificationPreferences,
  selectNotificationPreferences,
} from '../../redux/slices/notificationSlice';

const NotificationSettings = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const preferences = useSelector(selectNotificationPreferences);
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const handleToggle = async (channel, type) => {
    try {
      const updatedPreferences = {
        ...preferences,
        [channel]: {
          ...preferences[channel],
          [type]: !preferences[channel][type]
        }
      };

      await dispatch(updateNotificationPreferences(updatedPreferences)).unwrap();
      toast({
        title: 'Settings updated',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update settings',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const handleFrequencyChange = async (value) => {
    try {
      const updatedPreferences = {
        ...preferences,
        frequency: value
      };

      await dispatch(updateNotificationPreferences(updatedPreferences)).unwrap();
      toast({
        title: 'Notification frequency updated',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Failed to update frequency',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const categories = [
    {
      id: 'jobApplications',
      label: 'Job Applications',
      description: 'Updates about your job applications',
    },
    {
      id: 'jobRecommendations',
      label: 'Job Recommendations',
      description: 'New jobs that match your preferences',
    },
    {
      id: 'interviews',
      label: 'Interviews',
      description: 'Interview schedules and updates',
    },
    {
      id: 'messages',
      label: 'Messages',
      description: 'Messages from employers or other users',
    },
    {
      id: 'statusUpdates',
      label: 'Status Updates',
      description: 'Changes in application status',
    },
  ];

  return (
    <Container maxW="3xl" py={8}>
      <VStack spacing={8} align="stretch">
        <Box>
          <Heading size="lg" mb={2}>
            Notification Settings
          </Heading>
          <Text color="gray.500">
            Manage how and when you receive notifications
          </Text>
        </Box>

        <Alert status="info" borderRadius="md">
          <AlertIcon />
          You can customize your notification preferences for each type of update
        </Alert>

        {/* Email Notifications */}
        <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor} borderColor={borderColor}>
          <VStack align="stretch" spacing={6}>
            <HStack>
              <Icon as={FaEnvelope} color="blue.500" boxSize={6} />
              <Heading size="md">Email Notifications</Heading>
            </HStack>
            <VStack align="stretch" spacing={4}>
              {categories.map((category) => (
                <FormControl key={category.id}>
                  <HStack justify="space-between">
                    <VStack align="start" spacing={0}>
                      <FormLabel mb={0}>{category.label}</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        {category.description}
                      </Text>
                    </VStack>
                    <Switch
                      isChecked={preferences.email[category.id]}
                      onChange={() => handleToggle('email', category.id)}
                      colorScheme="blue"
                    />
                  </HStack>
                </FormControl>
              ))}
            </VStack>
          </VStack>
        </Box>

        {/* Push Notifications */}
        <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor} borderColor={borderColor}>
          <VStack align="stretch" spacing={6}>
            <HStack>
              <Icon as={FaMobile} color="purple.500" boxSize={6} />
              <Heading size="md">Push Notifications</Heading>
            </HStack>
            <VStack align="stretch" spacing={4}>
              {categories.filter(c => c.id !== 'jobRecommendations').map((category) => (
                <FormControl key={category.id}>
                  <HStack justify="space-between">
                    <VStack align="start" spacing={0}>
                      <FormLabel mb={0}>{category.label}</FormLabel>
                      <Text fontSize="sm" color="gray.500">
                        {category.description}
                      </Text>
                    </VStack>
                    <Switch
                      isChecked={preferences.push[category.id]}
                      onChange={() => handleToggle('push', category.id)}
                      colorScheme="purple"
                    />
                  </HStack>
                </FormControl>
              ))}
            </VStack>
          </VStack>
        </Box>

        {/* Notification Frequency */}
        <Box p={6} borderWidth="1px" borderRadius="lg" bg={bgColor} borderColor={borderColor}>
          <VStack align="stretch" spacing={6}>
            <HStack>
              <Icon as={FaClock} color="green.500" boxSize={6} />
              <Heading size="md">Notification Frequency</Heading>
            </HStack>
            <FormControl>
              <FormLabel>Email Digest Frequency</FormLabel>
              <Select
                value={preferences.frequency}
                onChange={(e) => handleFrequencyChange(e.target.value)}
              >
                <option value="instant">Instant</option>
                <option value="daily">Daily Digest</option>
                <option value="weekly">Weekly Digest</option>
              </Select>
              <Text fontSize="sm" color="gray.500" mt={2}>
                Choose how often you want to receive email notifications
              </Text>
            </FormControl>
          </VStack>
        </Box>

        <Divider />

        <HStack justify="flex-end" spacing={4}>
          <Button variant="ghost">Cancel</Button>
          <Button
            colorScheme="blue"
            leftIcon={<FaBell />}
            onClick={() => {
              toast({
                title: 'Settings saved',
                description: 'Your notification preferences have been updated',
                status: 'success',
                duration: 3000,
              });
            }}
          >
            Save Preferences
          </Button>
        </HStack>
      </VStack>
    </Container>
  );
};

export default NotificationSettings;