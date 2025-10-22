import React, { useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  IconButton,
  Badge,
  Button,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
  useDisclosure,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  Spinner,
  Center
} from '@chakra-ui/react';
import { BellIcon, CheckIcon, SettingsIcon } from '@chakra-ui/icons';
import { useNotifications } from '../hooks/useApi';
import { format } from 'date-fns';

const NotificationItem = ({ notification, onMarkAsRead }) => {
  const handleClick = () => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
    // Handle navigation based on notification type
    if (notification.data.url) {
      window.location.href = notification.data.url;
    }
  };

  return (
    <Box
      p={4}
      bg={notification.isRead ? 'gray.50' : 'white'}
      borderRadius="md"
      cursor="pointer"
      _hover={{ bg: 'gray.100' }}
      onClick={handleClick}
    >
      <HStack justifyContent="space-between" mb={2}>
        <Text fontWeight="bold" fontSize="sm">
          {notification.title}
        </Text>
        <Text fontSize="xs" color="gray.500">
          {format(new Date(notification.createdAt), 'MMM d, h:mm a')}
        </Text>
      </HStack>
      <Text fontSize="sm" color="gray.600">
        {notification.message}
      </Text>
      {!notification.isRead && (
        <Badge colorScheme="blue" mt={2}>
          New
        </Badge>
      )}
    </Box>
  );
};

const NotificationCenter = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    unreadCount,
    notifications,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead
  } = useNotifications();

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]);

  return (
    <>
      <Menu>
        <MenuButton
          as={IconButton}
          icon={<BellIcon />}
          variant="ghost"
          position="relative"
        >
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
        </MenuButton>
        <MenuList>
          <MenuItem onClick={onOpen}>
            View All Notifications
          </MenuItem>
          <MenuItem onClick={markAllAsRead} icon={<CheckIcon />}>
            Mark All as Read
          </MenuItem>
          <MenuDivider />
          <MenuItem icon={<SettingsIcon />}>
            Notification Settings
          </MenuItem>
        </MenuList>
      </Menu>

      <Drawer
        isOpen={isOpen}
        placement="right"
        onClose={onClose}
        size="md"
      >
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader>
            <HStack justifyContent="space-between">
              <Text>Notifications</Text>
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  leftIcon={<CheckIcon />}
                  onClick={markAllAsRead}
                >
                  Mark All as Read
                </Button>
              )}
            </HStack>
          </DrawerHeader>

          <DrawerBody>
            {loading ? (
              <Center py={8}>
                <Spinner />
              </Center>
            ) : notifications.length > 0 ? (
              <VStack spacing={4} align="stretch">
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkAsRead={markAsRead}
                  />
                ))}
              </VStack>
            ) : (
              <Center py={8}>
                <Text color="gray.500">No notifications</Text>
              </Center>
            )}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default NotificationCenter;