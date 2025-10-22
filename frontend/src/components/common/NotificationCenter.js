import React, { useEffect, useCallback } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  IconButton,
  Badge,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverBody,
  PopoverFooter,
  PopoverArrow,
  PopoverCloseButton,
  Button,
  useColorModeValue,
  Icon,
  Divider,
  useToast,
} from '@chakra-ui/react';
import {
  MdNotifications,
  MdCheckCircle,
  MdInfo,
  MdWarning,
  MdError,
  MdEmail,
  MdWork,
  MdPeople,
  MdEventNote,
} from 'react-icons/md';
import { useDispatch, useSelector } from 'react-redux';
import { format } from 'date-fns';
import {
  selectNotifications,
  selectUnreadCount,
  markAsRead,
  markAllAsRead,
  clearNotifications,
} from '../../store/slices/notificationSlice';

// WebSocket connection for real-time notifications
const setupWebSocket = (onMessage) => {
  const ws = new WebSocket(process.env.REACT_APP_WS_URL);

  ws.onmessage = (event) => {
    const notification = JSON.parse(event.data);
    onMessage(notification);
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  return () => {
    ws.close();
  };
};

const NotificationIcon = ({ type }) => {
  const icons = {
    success: MdCheckCircle,
    info: MdInfo,
    warning: MdWarning,
    error: MdError,
    message: MdEmail,
    job: MdWork,
    application: MdPeople,
    interview: MdEventNote,
  };

  const colors = {
    success: 'green.500',
    info: 'blue.500',
    warning: 'orange.500',
    error: 'red.500',
    message: 'purple.500',
    job: 'blue.500',
    application: 'teal.500',
    interview: 'pink.500',
  };

  const IconComponent = icons[type] || MdInfo;

  return <Icon as={IconComponent} color={colors[type]} boxSize={5} />;
};

const NotificationItem = ({ notification, onRead }) => {
  const bgColor = useColorModeValue('gray.50', 'gray.700');
  const hoverBgColor = useColorModeValue('gray.100', 'gray.600');

  return (
    <Box
      p={3}
      bg={notification.read ? 'transparent' : bgColor}
      _hover={{ bg: hoverBgColor }}
      borderRadius="md"
      cursor="pointer"
      onClick={() => onRead(notification.id)}
    >
      <HStack spacing={3} align="flex-start">
        <NotificationIcon type={notification.type} />
        <Box flex="1">
          <Text fontWeight={notification.read ? 'normal' : 'medium'}>
            {notification.title}
          </Text>
          <Text fontSize="sm" color="gray.500" noOfLines={2}>
            {notification.message}
          </Text>
          <Text fontSize="xs" color="gray.500" mt={1}>
            {format(new Date(notification.timestamp), 'MMM dd, yyyy h:mm a')}
          </Text>
        </Box>
        {!notification.read && (
          <Badge colorScheme="blue" variant="solid">
            New
          </Badge>
        )}
      </HStack>
    </Box>
  );
};

const NotificationCenter = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const notifications = useSelector(selectNotifications);
  const unreadCount = useSelector(selectUnreadCount);

  const handleNotification = useCallback((notification) => {
    dispatch(addNotification(notification));
    
    // Show toast for new notifications
    toast({
      title: notification.title,
      description: notification.message,
      status: notification.type,
      duration: 5000,
      isClosable: true,
      position: 'top-right',
    });
  }, [dispatch, toast]);

  useEffect(() => {
    const cleanup = setupWebSocket(handleNotification);
    return cleanup;
  }, [handleNotification]);

  const handleReadNotification = (id) => {
    dispatch(markAsRead(id));
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead());
  };

  const handleClearAll = () => {
    dispatch(clearNotifications());
  };

  return (
    <Popover placement="bottom-end">
      <PopoverTrigger>
        <Box position="relative" display="inline-block">
          <IconButton
            aria-label="Notifications"
            icon={<MdNotifications />}
            variant="ghost"
          />
          {unreadCount > 0 && (
            <Badge
              colorScheme="red"
              position="absolute"
              top="-1"
              right="-1"
              borderRadius="full"
            >
              {unreadCount}
            </Badge>
          )}
        </Box>
      </PopoverTrigger>
      <PopoverContent width="400px">
        <PopoverArrow />
        <PopoverCloseButton />
        <PopoverHeader>
          <HStack justify="space-between">
            <Text fontWeight="medium">Notifications</Text>
            {unreadCount > 0 && (
              <Button size="xs" onClick={handleMarkAllAsRead}>
                Mark all as read
              </Button>
            )}
          </HStack>
        </PopoverHeader>
        <PopoverBody maxH="400px" overflowY="auto">
          <VStack spacing={2} align="stretch">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onRead={handleReadNotification}
                />
              ))
            ) : (
              <Text color="gray.500" textAlign="center" py={4}>
                No notifications
              </Text>
            )}
          </VStack>
        </PopoverBody>
        {notifications.length > 0 && (
          <PopoverFooter>
            <Button size="sm" width="full" onClick={handleClearAll}>
              Clear All
            </Button>
          </PopoverFooter>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default NotificationCenter;