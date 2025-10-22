import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Container,
  Avatar,
  Text,
  Button,
  Badge,
  useToast,
  Skeleton
} from '@chakra-ui/react';
import { EditIcon } from '@chakra-ui/icons';
import { useQuery } from '../hooks/useApi';
import { userAPI } from '../services/api';
import UserProfileEdit from './UserProfileEdit';
import UserApplications from './UserApplications';
import UserSavedJobs from './UserSavedJobs';
import UserReviews from './UserReviews';

const UserProfile = () => {
  const toast = useToast();
  const [isEditing, setIsEditing] = React.useState(false);

  const {
    data: profile,
    loading,
    error,
    refresh
  } = useQuery(() => userAPI.getProfile());

  const handleProfileUpdate = () => {
    setIsEditing(false);
    refresh();
    toast({
      title: 'Profile updated',
      status: 'success',
      duration: 3000,
      isClosable: true
    });
  };

  if (loading) {
    return (
      <Container maxW="container.lg" py={8}>
        <VStack spacing={8} align="stretch">
          <HStack spacing={4}>
            <Skeleton height="100px" width="100px" borderRadius="full" />
            <VStack align="start" flex={1}>
              <Skeleton height="24px" width="200px" />
              <Skeleton height="20px" width="150px" />
            </VStack>
          </HStack>
          <Skeleton height="400px" />
        </VStack>
      </Container>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" py={10}>
        <Text color="red.500">Error loading profile: {error.message}</Text>
        <Button onClick={refresh} mt={4}>
          Retry
        </Button>
      </Box>
    );
  }

  if (isEditing) {
    return (
      <UserProfileEdit
        profile={profile}
        onSave={handleProfileUpdate}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <Container maxW="container.lg" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Profile Header */}
        <HStack spacing={4} align="start">
          <Avatar
            size="2xl"
            name={`${profile.firstName} ${profile.lastName}`}
            src={profile.avatar}
          />
          <VStack align="start" flex={1} spacing={2}>
            <HStack justify="space-between" width="full">
              <VStack align="start" spacing={1}>
                <Text fontSize="2xl" fontWeight="bold">
                  {profile.firstName} {profile.lastName}
                </Text>
                <Text color="gray.600">{profile.headline}</Text>
              </VStack>
              <Button
                leftIcon={<EditIcon />}
                onClick={() => setIsEditing(true)}
                size="sm"
              >
                Edit Profile
              </Button>
            </HStack>
            
            <HStack spacing={4}>
              <Badge colorScheme="blue">{profile.userType}</Badge>
              <Text color="gray.600">{profile.location}</Text>
            </HStack>

            {profile.currentCompany && (
              <Text color="gray.600">
                Currently at {profile.currentCompany}
              </Text>
            )}
          </VStack>
        </HStack>

        {/* Profile Content */}
        <Tabs colorScheme="blue" isLazy>
          <TabList>
            <Tab>Applications</Tab>
            <Tab>Saved Jobs</Tab>
            <Tab>Reviews</Tab>
            <Tab>Activity</Tab>
          </TabList>

          <TabPanels>
            <TabPanel>
              <UserApplications userId={profile.id} />
            </TabPanel>
            <TabPanel>
              <UserSavedJobs userId={profile.id} />
            </TabPanel>
            <TabPanel>
              <UserReviews userId={profile.id} />
            </TabPanel>
            <TabPanel>
              <UserActivity userId={profile.id} />
            </TabPanel>
          </TabPanels>
        </Tabs>
      </VStack>
    </Container>
  );
};

const UserActivity = ({ userId }) => {
  const { data: activities, loading } = useQuery(
    () => userAPI.getUserActivity(userId)
  );

  if (loading) {
    return <Skeleton height="200px" />;
  }

  return (
    <VStack align="stretch" spacing={4}>
      {activities?.map((activity) => (
        <Box
          key={activity.id}
          p={4}
          borderWidth={1}
          borderRadius="md"
          shadow="sm"
        >
          <HStack justify="space-between">
            <Text>{activity.description}</Text>
            <Text color="gray.500" fontSize="sm">
              {new Date(activity.timestamp).toLocaleDateString()}
            </Text>
          </HStack>
        </Box>
      ))}
    </VStack>
  );
};

export default UserProfile;