import React, { useEffect, useRef } from 'react';
import {
  Box,
  VStack,
  HStack,
  Grid,
  GridItem,
  Text,
  Input,
  IconButton,
  Avatar,
  Badge,
  Button,
  Divider,
  useColorModeValue,
  Spinner,
  useToast,
  Tooltip,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useDisclosure,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  DrawerHeader,
  DrawerBody,
} from '@chakra-ui/react';
import { useDispatch, useSelector } from 'react-redux';
import { format } from 'date-fns';
import {
  FaPaperPlane,
  FaPlus,
  FaPaperclip,
  FaSmile,
  FaEllipsisV,
  FaImage,
  FaFile,
  FaSearch,
  FaVideo,
  FaPhone,
} from 'react-icons/fa';
import {
  fetchConversations,
  fetchMessages,
  sendMessage,
  markConversationRead,
  selectConversations,
  selectCurrentConversation,
  selectMessages,
  selectChatLoading,
  setCurrentConversation,
} from '../../redux/slices/chatSlice';
import NewConversation from './NewConversation';
import MessageInput from './MessageInput';

const ConversationList = ({ conversations, currentId, onSelect, loading }) => {
  const bgColor = useColorModeValue('white', 'gray.700');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');
  const hoverBg = useColorModeValue('gray.50', 'gray.600');

  if (loading) {
    return (
      <Box textAlign="center" py={8}>
        <Spinner size="lg" />
      </Box>
    );
  }

  return (
    <VStack spacing={0} align="stretch">
      {conversations.map((conversation) => (
        <Box
          key={conversation.id}
          p={4}
          cursor="pointer"
          bg={conversation.id === currentId ? selectedBg : bgColor}
          _hover={{ bg: conversation.id === currentId ? selectedBg : hoverBg }}
          onClick={() => onSelect(conversation)}
        >
          <HStack spacing={4}>
            <Avatar
              size="md"
              name={conversation.recipient.name}
              src={conversation.recipient.avatar}
            />
            <VStack align="start" flex={1} spacing={1}>
              <HStack justify="space-between" width="full">
                <Text fontWeight="medium">{conversation.recipient.name}</Text>
                <Text fontSize="xs" color="gray.500">
                  {format(new Date(conversation.lastMessage?.createdAt), 'MMM d')}
                </Text>
              </HStack>
              <HStack justify="space-between" width="full">
                <Text fontSize="sm" color="gray.500" noOfLines={1}>
                  {conversation.lastMessage?.content || 'No messages yet'}
                </Text>
                {conversation.unreadCount > 0 && (
                  <Badge colorScheme="blue" borderRadius="full">
                    {conversation.unreadCount}
                  </Badge>
                )}
              </HStack>
            </VStack>
          </HStack>
        </Box>
      ))}
    </VStack>
  );
};

const MessageList = ({ messages, currentUser }) => {
  const messagesEndRef = useRef(null);
  const bgColor = useColorModeValue('blue.50', 'blue.900');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <VStack spacing={4} align="stretch" p={4} overflowY="auto">
      {messages.map((message) => (
        <Box
          key={message.id}
          alignSelf={message.senderId === currentUser.id ? 'flex-end' : 'flex-start'}
          maxW="70%"
        >
          <Box
            bg={message.senderId === currentUser.id ? bgColor : 'gray.100'}
            p={3}
            borderRadius="lg"
          >
            <Text>{message.content}</Text>
            {message.attachments?.map((attachment) => (
              <Box key={attachment.id} mt={2}>
                {attachment.type === 'image' ? (
                  <Box
                    as="img"
                    src={attachment.url}
                    alt="attachment"
                    maxH="200px"
                    borderRadius="md"
                  />
                ) : (
                  <HStack
                    p={2}
                    bg="white"
                    borderRadius="md"
                    spacing={2}
                  >
                    <FaFile />
                    <Text fontSize="sm">{attachment.name}</Text>
                    <Button size="sm" variant="ghost">
                      Download
                    </Button>
                  </HStack>
                )}
              </Box>
            ))}
            <Text fontSize="xs" color="gray.500" textAlign="right" mt={1}>
              {format(new Date(message.createdAt), 'HH:mm')}
            </Text>
          </Box>
        </Box>
      ))}
      <div ref={messagesEndRef} />
    </VStack>
  );
};

const Chat = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const {
    isOpen: isNewChatOpen,
    onOpen: onNewChatOpen,
    onClose: onNewChatClose,
  } = useDisclosure();

  const conversations = useSelector(selectConversations);
  const currentConversation = useSelector(selectCurrentConversation);
  const messages = useSelector(selectMessages);
  const loading = useSelector(selectChatLoading);
  const currentUser = useSelector(state => state.auth.user);

  useEffect(() => {
    dispatch(fetchConversations());
  }, [dispatch]);

  useEffect(() => {
    if (currentConversation) {
      dispatch(fetchMessages(currentConversation.id));
      dispatch(markConversationRead(currentConversation.id));
    }
  }, [dispatch, currentConversation]);

  const handleSelectConversation = (conversation) => {
    dispatch(setCurrentConversation(conversation));
  };

  const handleSendMessage = async (content, attachments) => {
    if (!content.trim() && !attachments?.length) return;

    try {
      await dispatch(sendMessage({
        conversationId: currentConversation.id,
        content,
        attachments,
      })).unwrap();
    } catch (error) {
      toast({
        title: 'Failed to send message',
        description: error,
        status: 'error',
        duration: 3000,
      });
    }
  };

  return (
    <Grid
      h="calc(100vh - 64px)"
      templateColumns={{ base: "1fr", md: "350px 1fr" }}
      gap={0}
    >
      {/* Conversation List */}
      <GridItem
        borderRight="1px"
        borderColor={useColorModeValue('gray.200', 'gray.700')}
        bg={useColorModeValue('white', 'gray.800')}
        display={{ base: !currentConversation ? 'block' : 'none', md: 'block' }}
      >
        <VStack spacing={0} h="full">
          <HStack
            justify="space-between"
            w="full"
            p={4}
            borderBottom="1px"
            borderColor={useColorModeValue('gray.200', 'gray.700')}
          >
            <Text fontSize="xl" fontWeight="bold">
              Messages
            </Text>
            <IconButton
              icon={<FaPlus />}
              variant="ghost"
              onClick={onNewChatOpen}
              aria-label="New conversation"
            />
          </HStack>

          <Box overflowY="auto" w="full" flex={1}>
            <ConversationList
              conversations={conversations}
              currentId={currentConversation?.id}
              onSelect={handleSelectConversation}
              loading={loading}
            />
          </Box>
        </VStack>
      </GridItem>

      {/* Message Area */}
      <GridItem
        display={{ base: currentConversation ? 'block' : 'none', md: 'block' }}
        bg={useColorModeValue('gray.50', 'gray.900')}
      >
        {currentConversation ? (
          <VStack h="full" spacing={0}>
            {/* Chat Header */}
            <HStack
              w="full"
              p={4}
              bg={useColorModeValue('white', 'gray.800')}
              borderBottom="1px"
              borderColor={useColorModeValue('gray.200', 'gray.700')}
              spacing={4}
            >
              <IconButton
                display={{ base: 'flex', md: 'none' }}
                icon={<FaEllipsisV />}
                variant="ghost"
                onClick={() => dispatch(setCurrentConversation(null))}
                aria-label="Back to conversations"
              />
              <Avatar
                size="sm"
                name={currentConversation.recipient.name}
                src={currentConversation.recipient.avatar}
              />
              <VStack align="start" spacing={0} flex={1}>
                <Text fontWeight="medium">
                  {currentConversation.recipient.name}
                </Text>
                <Text fontSize="sm" color="gray.500">
                  {currentConversation.recipient.title}
                </Text>
              </VStack>
              <HStack spacing={2}>
                <IconButton
                  icon={<FaPhone />}
                  variant="ghost"
                  aria-label="Voice call"
                />
                <IconButton
                  icon={<FaVideo />}
                  variant="ghost"
                  aria-label="Video call"
                />
                <IconButton
                  icon={<FaSearch />}
                  variant="ghost"
                  aria-label="Search messages"
                />
                <Menu>
                  <MenuButton
                    as={IconButton}
                    icon={<FaEllipsisV />}
                    variant="ghost"
                    aria-label="More options"
                  />
                  <MenuList>
                    <MenuItem>View profile</MenuItem>
                    <MenuItem>Block user</MenuItem>
                    <MenuItem>Clear chat</MenuItem>
                    <MenuItem color="red.500">Report</MenuItem>
                  </MenuList>
                </Menu>
              </HStack>
            </HStack>

            {/* Messages */}
            <Box flex={1} overflowY="auto" w="full">
              <MessageList
                messages={messages}
                currentUser={currentUser}
              />
            </Box>

            {/* Message Input */}
            <Box
              p={4}
              bg={useColorModeValue('white', 'gray.800')}
              borderTop="1px"
              borderColor={useColorModeValue('gray.200', 'gray.700')}
              w="full"
            >
              <MessageInput onSendMessage={handleSendMessage} />
            </Box>
          </VStack>
        ) : (
          <VStack
            h="full"
            justify="center"
            align="center"
            spacing={4}
            p={8}
            color="gray.500"
          >
            <Text fontSize="xl">Select a conversation or start a new one</Text>
            <Button
              leftIcon={<FaPlus />}
              colorScheme="blue"
              onClick={onNewChatOpen}
            >
              New Conversation
            </Button>
          </VStack>
        )}
      </GridItem>

      {/* New Conversation Drawer */}
      <NewConversation isOpen={isNewChatOpen} onClose={onNewChatClose} />
    </Grid>
  );
};

export default Chat;