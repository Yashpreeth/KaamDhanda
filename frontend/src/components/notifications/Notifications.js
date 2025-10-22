import React, { useEffect, useCallback } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  IconButton,
  Button,
  Badge,
  useColorModeValue,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverBody,
  PopoverFooter,
  PopoverArrow,
  PopoverCloseButton,
  Portal,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  Icon,
  Divider,
  useToast,
  Spinner,
  useBreakpointValue,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  FaBell,
  FaCheckCircle,
  FaEnvelope,
  FaBriefcase,
  FaCalendarAlt,
  FaComments,
  FaCog,
} from 'react-icons/fa';
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  selectAllNotifications,
  selectUnreadCount,
  selectNotificationLoading,
} from '../../redux/slices/notificationSlice';

const NotificationIcon = ({ type }) => {
  const icons = {
    application: FaBriefcase,
    message: FaEnvelope,
    interview: FaCalendarAlt,
    chat: FaComments,
    system: FaCog,
  };

  const colors = {
    application: 'blue',
    message: 'green',
    interview: 'purple',
    chat: 'teal',
    system: 'gray',
  };

  const IconComponent = icons[type] || FaBell;
  
  return <Icon as={IconComponent} color={`${colors[type]}.500`} boxSize={5} />;
};

const NotificationItem = ({ notification, onRead }) => {
  const navigate = useNavigate();
  const bgColor = useColorModeValue('gray.50', 'gray.700');

  const handleClick = () => {
    onRead(notification.id);
    if (notification.link) {
      navigate(notification.link);
    }
  };

  return (
    <Box
      p={4}
      cursor="pointer"
      borderRadius="md"
      bg={notification.read ? 'transparent' : bgColor}
      _hover={{ bg: useColorModeValue('gray.100', 'gray.600') }}
      onClick={handleClick}
    >
      <HStack spacing={4} align="start">
        <Box pt={1}>
          <NotificationIcon type={notification.type} />
        </Box>
        <VStack align="start" spacing={1} flex={1}>
          <Text fontWeight={notification.read ? 'normal' : 'medium'}>
            {notification.title}
          </Text>
          <Text fontSize="sm" color="gray.500" noOfLines={2}>
            {notification.message}
          </Text>
          <Text fontSize="xs" color="gray.500">
            {new Date(notification.createdAt).toLocaleString()}
          </Text>
        </VStack>
        {!notification.read && (
          <Badge colorScheme="blue" variant="solid">
            New
          </Badge>
        )}
      </HStack>
    </Box>
  );
};

const NotificationsList = ({ notifications, onRead, loading }) => {
  if (loading) {
    return (
      <Box textAlign="center" py={4}>
        <Spinner size="lg" />
      </Box>
    );
  }

  if (!notifications.length) {
    return (
      <Box textAlign="center" py={8}>
        <Icon as={FaBell} boxSize={8} color="gray.400" mb={4} />
        <Text color="gray.500">No notifications yet</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={2} align="stretch">
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onRead={onRead}
        />
      ))}
    </VStack>
  );
};

const Notifications = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const notifications = useSelector(selectAllNotifications);
  const unreadCount = useSelector(selectUnreadCount);
  const loading = useSelector(selectNotificationLoading);
  const isMobile = useBreakpointValue({ base: true, md: false });

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleRead = useCallback(async (notificationId) => {
    try {
      await dispatch(markNotificationRead(notificationId)).unwrap();
    } catch (error) {
      toast({
        title: 'Error',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  }, [dispatch, toast]);

  const handleMarkAllRead = async () => {
    try {
      await dispatch(markAllNotificationsRead()).unwrap();
      toast({
        title: 'Success',
        description: 'All notifications marked as read',
        status: 'success',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const NotificationsContent = () => (
    <VStack spacing={4} align="stretch">
      <HStack justify="space-between" align="center">
        <Text fontSize="lg" fontWeight="bold">
          Notifications
        </Text>
        <Button
          size="sm"
          variant="ghost"
          colorScheme="blue"
          onClick={handleMarkAllRead}
          isDisabled={!unreadCount}
        >
          Mark all as read
        </Button>
      </HStack>
      <Divider />
      <NotificationsList
        notifications={notifications}
        onRead={handleRead}
        loading={loading}
      />
      <Divider />
      <Button
        as={RouterLink}
        to="/notifications/settings"
        variant="ghost"
        size="sm"
        leftIcon={<FaCog />}
        alignSelf="center"
      >
        Notification Settings
      </Button>
    </VStack>
  );

  return (
    <>
      <Box position="relative">
        <PopoverTrigger>
          <IconButton
            aria-label="Notifications"
            icon={<FaBell />}
            variant="ghost"
            onClick={isMobile ? onOpen : undefined}
          />
        </PopoverTrigger>
        {unreadCount > 0 && (
          <Badge
            colorScheme="red"
            position="absolute"
            top="-1"
            right="-1"
            borderRadius="full"
            fontSize="xs"
          >
            {unreadCount}
          </Badge>
        )}
      </Box>

      {isMobile ? (
        <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
          <DrawerOverlay />
          <DrawerContent>
            <DrawerCloseButton />
            <DrawerHeader borderBottomWidth="1px">Notifications</DrawerHeader>
            <DrawerBody>
              <NotificationsContent />
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      ) : (
        <Popover>
          <PopoverContent width="400px">
            <PopoverArrow />
            <PopoverCloseButton />
            <PopoverHeader borderBottomWidth="1px">Notifications</PopoverHeader>
            <PopoverBody maxHeight="60vh" overflowY="auto">
              <NotificationsContent />
            </PopoverBody>
          </PopoverContent>
        </Popover>
      )}
    </>
  );
};

export default Notifications;