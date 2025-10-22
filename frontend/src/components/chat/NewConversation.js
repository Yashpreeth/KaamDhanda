import React, { useState, useEffect } from 'react';
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  VStack,
  HStack,
  Input,
  Avatar,
  Text,
  Box,
  Button,
  useColorModeValue,
  InputGroup,
  InputLeftElement,
  Divider,
  useToast,
  Spinner,
} from '@chakra-ui/react';
import { FaSearch } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { createConversation } from '../../redux/slices/chatSlice';

const NewConversation = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState('');

  const bgColor = useColorModeValue('white', 'gray.800');
  const hoverBg = useColorModeValue('gray.50', 'gray.700');

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim()) {
        setUsers([]);
        return;
      }

      setSearching(true);
      try {
        const response = await axios.get(`/api/users/search?q=${searchQuery}`);
        setUsers(response.data);
      } catch (error) {
        toast({
          title: 'Error searching users',
          description: error.response?.data?.message || 'Something went wrong',
          status: 'error',
          duration: 3000,
        });
      } finally {
        setSearching(false);
      }
    };

    const debounceTimer = setTimeout(searchUsers, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, toast]);

  const handleStartConversation = async () => {
    if (!selectedUser || !message.trim()) return;

    try {
      await dispatch(createConversation({
        recipientId: selectedUser.id,
        initialMessage: message,
      })).unwrap();

      toast({
        title: 'Conversation started',
        status: 'success',
        duration: 2000,
      });

      onClose();
    } catch (error) {
      toast({
        title: 'Failed to start conversation',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} placement="right" size="md">
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader borderBottomWidth="1px">New Conversation</DrawerHeader>

        <DrawerBody>
          <VStack spacing={4} align="stretch">
            <InputGroup>
              <InputLeftElement pointerEvents="none">
                <FaSearch color="gray.300" />
              </InputLeftElement>
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSelectedUser(null);
                }}
              />
            </InputGroup>

            {searching ? (
              <Box textAlign="center" py={4}>
                <Spinner size="lg" />
              </Box>
            ) : users.length > 0 ? (
              <VStack align="stretch" spacing={0} maxH="300px" overflowY="auto">
                {users.map((user) => (
                  <Box
                    key={user.id}
                    p={3}
                    cursor="pointer"
                    bg={selectedUser?.id === user.id ? hoverBg : bgColor}
                    _hover={{ bg: hoverBg }}
                    onClick={() => setSelectedUser(user)}
                    borderRadius="md"
                  >
                    <HStack spacing={3}>
                      <Avatar
                        size="md"
                        name={user.name}
                        src={user.avatar}
                      />
                      <VStack align="start" spacing={0}>
                        <Text fontWeight="medium">{user.name}</Text>
                        <Text fontSize="sm" color="gray.500">
                          {user.title || user.email}
                        </Text>
                      </VStack>
                    </HStack>
                  </Box>
                ))}
              </VStack>
            ) : searchQuery && !searching ? (
              <Box textAlign="center" py={4} color="gray.500">
                No users found
              </Box>
            ) : null}

            {selectedUser && (
              <>
                <Divider />
                <Box>
                  <Text mb={2} fontWeight="medium">
                    Send message to {selectedUser.name}
                  </Text>
                  <Input
                    placeholder="Type your message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    multiline
                    rows={4}
                  />
                </Box>
                <Button
                  colorScheme="blue"
                  isDisabled={!message.trim()}
                  onClick={handleStartConversation}
                >
                  Start Conversation
                </Button>
              </>
            )}
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};

export default NewConversation;