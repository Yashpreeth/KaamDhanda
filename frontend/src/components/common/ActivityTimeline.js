import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Icon,
  Circle,
  Divider,
  useColorModeValue,
  Badge,
  Avatar,
  Flex,
  Button,
} from '@chakra-ui/react';
import {
  MdWork,
  MdPerson,
  MdMessage,
  MdAssignment,
  MdStar,
  MdCheck,
  MdClose,
  MdSchedule,
} from 'react-icons/md';
import { format, isToday, isYesterday } from 'date-fns';

const getActivityIcon = (type) => {
  switch (type) {
    case 'JOB_POSTED':
    case 'JOB_UPDATED':
      return MdWork;
    case 'APPLICATION_SUBMITTED':
    case 'APPLICATION_UPDATED':
      return MdAssignment;
    case 'PROFILE_UPDATED':
      return MdPerson;
    case 'MESSAGE_RECEIVED':
    case 'MESSAGE_SENT':
      return MdMessage;
    case 'REVIEW_SUBMITTED':
      return MdStar;
    case 'APPLICATION_ACCEPTED':
      return MdCheck;
    case 'APPLICATION_REJECTED':
      return MdClose;
    case 'INTERVIEW_SCHEDULED':
      return MdSchedule;
    default:
      return MdWork;
  }
};

const getActivityColor = (type) => {
  switch (type) {
    case 'JOB_POSTED':
      return 'blue';
    case 'APPLICATION_SUBMITTED':
      return 'purple';
    case 'PROFILE_UPDATED':
      return 'teal';
    case 'MESSAGE_RECEIVED':
    case 'MESSAGE_SENT':
      return 'green';
    case 'REVIEW_SUBMITTED':
      return 'yellow';
    case 'APPLICATION_ACCEPTED':
      return 'green';
    case 'APPLICATION_REJECTED':
      return 'red';
    case 'INTERVIEW_SCHEDULED':
      return 'orange';
    default:
      return 'gray';
  }
};

const formatDate = (date) => {
  if (isToday(date)) {
    return `Today, ${format(date, 'h:mm a')}`;
  }
  if (isYesterday(date)) {
    return `Yesterday, ${format(date, 'h:mm a')}`;
  }
  return format(date, 'MMM d, yyyy h:mm a');
};

const ActivityItem = ({
  type,
  title,
  description,
  timestamp,
  actor,
  entity,
  action,
  onActionClick,
}) => {
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const iconColor = getActivityColor(type);

  return (
    <Box
      p={4}
      bg={bgColor}
      borderWidth="1px"
      borderColor={borderColor}
      borderRadius="lg"
      _hover={{ shadow: 'sm' }}
      transition="all 0.2s"
    >
      <HStack spacing={4} align="flex-start">
        <Circle
          size="40px"
          bg={`${iconColor}.50`}
          color={`${iconColor}.500`}
        >
          <Icon as={getActivityIcon(type)} w={5} h={5} />
        </Circle>
        <Box flex="1">
          <HStack justify="space-between" mb={1}>
            <Text fontWeight="medium">{title}</Text>
            <Text fontSize="sm" color="gray.500">
              {formatDate(new Date(timestamp))}
            </Text>
          </HStack>
          {description && (
            <Text color="gray.600" fontSize="sm" mb={2}>
              {description}
            </Text>
          )}
          <HStack spacing={4}>
            {actor && (
              <HStack>
                <Avatar size="xs" name={actor.name} src={actor.avatar} />
                <Text fontSize="sm" color="gray.500">
                  {actor.name}
                </Text>
              </HStack>
            )}
            {entity && (
              <Badge colorScheme={getActivityColor(type)}>
                {entity.type}: {entity.name}
              </Badge>
            )}
          </HStack>
          {action && (
            <Button
              size="sm"
              colorScheme={getActivityColor(type)}
              variant="ghost"
              mt={2}
              onClick={() => onActionClick(action)}
            >
              {action.label}
            </Button>
          )}
        </Box>
      </HStack>
    </Box>
  );
};

const ActivityTimeline = ({
  activities,
  maxItems = 5,
  showViewAll = true,
  onViewAll,
  onActionClick,
}) => {
  const displayedActivities = activities.slice(0, maxItems);

  return (
    <VStack spacing={4} align="stretch">
      {displayedActivities.map((activity, index) => (
        <React.Fragment key={activity.id}>
          <ActivityItem {...activity} onActionClick={onActionClick} />
          {index < displayedActivities.length - 1 && (
            <Divider borderStyle="dashed" />
          )}
        </React.Fragment>
      ))}
      {showViewAll && activities.length > maxItems && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onViewAll}
          alignSelf="center"
        >
          View All Activities
        </Button>
      )}
    </VStack>
  );
};

export default ActivityTimeline;

// Example usage:
/*
const activities = [
  {
    id: 1,
    type: 'JOB_POSTED',
    title: 'New Job Posted',
    description: 'Senior Software Engineer position has been posted',
    timestamp: '2025-10-21T10:30:00Z',
    actor: {
      name: 'John Doe',
      avatar: 'https://example.com/avatar.jpg'
    },
    entity: {
      type: 'Job',
      name: 'Senior Software Engineer'
    },
    action: {
      label: 'View Job',
      type: 'VIEW_JOB',
      payload: { jobId: 123 }
    }
  },
  // ... more activities
];

<ActivityTimeline
  activities={activities}
  onActionClick={(action) => {
    console.log('Action clicked:', action);
  }}
  onViewAll={() => {
    console.log('View all clicked');
  }}
/>
*/