import React, { useEffect } from 'react';
import {
  VStack,
  HStack,
  Box,
  Text,
  Badge,
  Button,
  useColorModeValue,
  Icon,
  SimpleGrid,
  Select,
  Spinner,
  useToast,
  Heading,
  Divider,
  Avatar,
  AvatarGroup,
  Tooltip,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
} from '@chakra-ui/react';
import {
  MdVideoCall,
  MdPhone,
  MdLocationOn,
  MdAssignment,
  MdMoreVert,
  MdCalendarToday,
  MdAccessTime,
  MdPeople,
  MdCheck,
  MdClose,
  MdEdit,
} from 'react-icons/md';
import { format } from 'date-fns';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchInterviews,
  cancelInterview,
  respondToInterview,
  selectAllInterviews,
  selectInterviewStatistics,
  selectInterviewLoading,
  selectInterviewError,
  setFilter,
} from '../../redux/slices/interviewsSlice';

const InterviewStatusBadge = ({ status }) => {
  const statusColors = {
    scheduled: 'blue',
    completed: 'green',
    cancelled: 'red',
    'in-progress': 'orange',
    pending: 'yellow'
  };

  return (
    <Badge colorScheme={statusColors[status] || 'gray'}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};

const InterviewModeIcon = ({ mode }) => {
  const icons = {
    'Video Call': MdVideoCall,
    'Phone Call': MdPhone,
    'In-Person': MdLocationOn,
    'Take-Home Assignment': MdAssignment
  };

  return (
    <Tooltip label={mode}>
      <Icon as={icons[mode]} boxSize={5} />
    </Tooltip>
  );
};

const InterviewCard = ({ interview, userRole, onEdit, onCancel, onRespond }) => {
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const bgColor = useColorModeValue('white', 'gray.700');
  const scheduledTime = new Date(interview.scheduledAt);

  return (
    <Box
      p={6}
      borderWidth="1px"
      borderRadius="lg"
      borderColor={borderColor}
      bg={bgColor}
      shadow="sm"
    >
      <VStack align="stretch" spacing={4}>
        <HStack justify="space-between">
          <HStack>
            <InterviewModeIcon mode={interview.mode} />
            <VStack align="start" spacing={0}>
              <Text fontSize="lg" fontWeight="semibold">
                {interview.type} Interview
              </Text>
              <Text color="gray.600">
                with {interview.company}
              </Text>
            </VStack>
          </HStack>
          <HStack>
            <InterviewStatusBadge status={interview.status} />
            <Menu>
              <MenuButton
                as={IconButton}
                icon={<MdMoreVert />}
                variant="ghost"
                size="sm"
              />
              <MenuList>
                {userRole === 'employer' && (
                  <MenuItem icon={<MdEdit />} onClick={() => onEdit(interview)}>
                    Edit Interview
                  </MenuItem>
                )}
                <MenuItem
                  icon={<MdClose />}
                  onClick={() => onCancel(interview.id)}
                  color="red.500"
                >
                  Cancel Interview
                </MenuItem>
              </MenuList>
            </Menu>
          </HStack>
        </HStack>

        <SimpleGrid columns={2} spacing={4}>
          <HStack>
            <Icon as={MdCalendarToday} color="gray.500" />
            <Text>{format(scheduledTime, 'MMMM d, yyyy')}</Text>
          </HStack>
          <HStack>
            <Icon as={MdAccessTime} color="gray.500" />
            <Text>{format(scheduledTime, 'h:mm a')}</Text>
          </HStack>
        </SimpleGrid>

        {interview.location && (
          <HStack>
            <Icon as={MdLocationOn} color="gray.500" />
            <Text>{interview.location}</Text>
          </HStack>
        )}

        <Box>
          <Text fontSize="sm" color="gray.600" mb={2}>
            Interviewers:
          </Text>
          <AvatarGroup size="sm" max={3}>
            {interview.participants.map((participant) => (
              <Tooltip key={participant.id} label={participant.name}>
                <Avatar
                  name={participant.name}
                  src={participant.avatar}
                />
              </Tooltip>
            ))}
          </AvatarGroup>
        </Box>

        {interview.status === 'scheduled' && userRole === 'candidate' && (
          <HStack spacing={4}>
            <Button
              leftIcon={<MdCheck />}
              colorScheme="green"
              size="sm"
              onClick={() => onRespond(interview.id, 'accept')}
            >
              Accept
            </Button>
            <Button
              leftIcon={<MdClose />}
              colorScheme="red"
              size="sm"
              variant="outline"
              onClick={() => onRespond(interview.id, 'decline')}
            >
              Decline
            </Button>
          </HStack>
        )}
      </VStack>
    </Box>
  );
};

const InterviewsList = ({ userRole }) => {
  const dispatch = useDispatch();
  const toast = useToast();

  const interviews = useSelector(selectAllInterviews);
  const statistics = useSelector(selectInterviewStatistics);
  const loading = useSelector(selectInterviewLoading);
  const error = useSelector(selectInterviewError);

  useEffect(() => {
    dispatch(fetchInterviews({ role: userRole }));
  }, [dispatch, userRole]);

  const handleCancel = async (interviewId) => {
    try {
      await dispatch(cancelInterview({
        interviewId,
        reason: 'Cancelled by user'
      })).unwrap();
      
      toast({
        title: 'Interview cancelled successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to cancel interview',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  const handleRespond = async (interviewId, response) => {
    try {
      await dispatch(respondToInterview({
        interviewId,
        response
      })).unwrap();
      
      toast({
        title: `Interview ${response}ed successfully`,
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to respond to interview',
        description: error.message,
        status: 'error',
        duration: 5000,
      });
    }
  };

  if (error) {
    return (
      <Box textAlign="center" py={10}>
        <Text color="red.500">{error}</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch">
      {/* Statistics */}
      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
        <Box p={4} borderWidth="1px" borderRadius="lg" textAlign="center">
          <Text fontSize="2xl" fontWeight="bold" color="blue.500">
            {statistics.scheduled}
          </Text>
          <Text>Scheduled</Text>
        </Box>
        <Box p={4} borderWidth="1px" borderRadius="lg" textAlign="center">
          <Text fontSize="2xl" fontWeight="bold" color="green.500">
            {statistics.completed}
          </Text>
          <Text>Completed</Text>
        </Box>
        <Box p={4} borderWidth="1px" borderRadius="lg" textAlign="center">
          <Text fontSize="2xl" fontWeight="bold" color="red.500">
            {statistics.cancelled}
          </Text>
          <Text>Cancelled</Text>
        </Box>
        <Box p={4} borderWidth="1px" borderRadius="lg" textAlign="center">
          <Text fontSize="2xl" fontWeight="bold" color="yellow.500">
            {statistics.pending}
          </Text>
          <Text>Pending</Text>
        </Box>
      </SimpleGrid>

      {/* Filters */}
      <HStack spacing={4}>
        <Select
          placeholder="Filter by status"
          onChange={(e) => dispatch(setFilter({ status: e.target.value }))}
        >
          <option value="all">All Interviews</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="pending">Pending</option>
        </Select>

        <Select
          placeholder="Filter by date"
          onChange={(e) => dispatch(setFilter({ date: e.target.value }))}
        >
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
          <option value="all">All Dates</option>
        </Select>
      </HStack>

      {/* Interviews List */}
      {loading ? (
        <VStack py={10}>
          <Spinner size="xl" />
        </VStack>
      ) : interviews.length === 0 ? (
        <Box textAlign="center" py={10}>
          <Text color="gray.500">No interviews found</Text>
        </Box>
      ) : (
        <VStack spacing={4}>
          {interviews.map((interview) => (
            <InterviewCard
              key={interview.id}
              interview={interview}
              userRole={userRole}
              onEdit={() => {}}
              onCancel={handleCancel}
              onRespond={handleRespond}
            />
          ))}
        </VStack>
      )}
    </VStack>
  );
};

export default InterviewsList;