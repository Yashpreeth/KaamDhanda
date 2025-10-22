import React, { useState, useRef } from 'react';
import {
  HStack,
  Input,
  IconButton,
  useColorModeValue,
  Box,
  VStack,
  Text,
  Image,
  Progress,
  CloseButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Portal,
  SimpleGrid,
} from '@chakra-ui/react';
import {
  FaPaperPlane,
  FaPaperclip,
  FaSmile,
  FaImage,
  FaFile,
  FaCamera,
  FaMicrophone,
  FaMapMarkerAlt,
} from 'react-icons/fa';
import EmojiPicker from 'emoji-picker-react';

const MessageInput = ({ onSendMessage }) => {
  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef();
  const inputBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() || attachments.length > 0) {
      onSendMessage(message, attachments);
      setMessage('');
      setAttachments([]);
    }
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    setIsUploading(true);

    try {
      const newAttachments = await Promise.all(
        files.map(async (file) => {
          // Simulating file upload - replace with actual upload logic
          await new Promise(resolve => setTimeout(resolve, 1000));
          return {
            id: Math.random().toString(36).substr(2, 9),
            name: file.name,
            type: file.type.startsWith('image/') ? 'image' : 'file',
            url: file.type.startsWith('image/')
              ? URL.createObjectURL(file)
              : null,
            size: file.size,
          };
        })
      );

      setAttachments((prev) => [...prev, ...newAttachments]);
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <VStack spacing={2} align="stretch">
        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <SimpleGrid columns={4} spacing={2} px={2}>
            {attachments.map((attachment) => (
              <Box
                key={attachment.id}
                position="relative"
                borderWidth="1px"
                borderRadius="md"
                p={2}
              >
                {attachment.type === 'image' ? (
                  <Image
                    src={attachment.url}
                    alt={attachment.name}
                    maxH="100px"
                    objectFit="cover"
                    borderRadius="md"
                  />
                ) : (
                  <HStack>
                    <FaFile />
                    <Text fontSize="sm" noOfLines={1}>
                      {attachment.name}
                    </Text>
                  </HStack>
                )}
                <CloseButton
                  size="sm"
                  position="absolute"
                  top={-2}
                  right={-2}
                  onClick={() => removeAttachment(attachment.id)}
                />
              </Box>
            ))}
          </SimpleGrid>
        )}

        {/* Upload Progress */}
        {isUploading && (
          <Progress size="xs" isIndeterminate colorScheme="blue" />
        )}

        {/* Input Area */}
        <HStack spacing={2}>
          <Menu placement="top">
            <MenuButton
              as={IconButton}
              icon={<FaPaperclip />}
              variant="ghost"
              aria-label="Add attachment"
            />
            <Portal>
              <MenuList>
                <MenuItem
                  icon={<FaImage />}
                  onClick={() => {
                    fileInputRef.current.click();
                  }}
                >
                  Photo/Video
                </MenuItem>
                <MenuItem icon={<FaFile />}>Document</MenuItem>
                <MenuItem icon={<FaCamera />}>Camera</MenuItem>
                <MenuItem icon={<FaMicrophone />}>Voice Message</MenuItem>
                <MenuItem icon={<FaMapMarkerAlt />}>Location</MenuItem>
              </MenuList>
            </Portal>
          </Menu>

          <Input
            type="file"
            ref={fileInputRef}
            display="none"
            multiple
            accept="image/*,video/*,.pdf,.doc,.docx"
            onChange={handleFileSelect}
          />

          <Input
            flex={1}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            bg={inputBg}
            borderColor={borderColor}
          />

          <Menu placement="top-end">
            <MenuButton
              as={IconButton}
              icon={<FaSmile />}
              variant="ghost"
              aria-label="Add emoji"
            />
            <Portal>
              <Box position="absolute" bottom="100%" right={0} zIndex={1000}>
                <EmojiPicker
                  onEmojiClick={(emojiObject) => {
                    setMessage((prev) => prev + emojiObject.emoji);
                  }}
                />
              </Box>
            </Portal>
          </Menu>

          <IconButton
            type="submit"
            colorScheme="blue"
            icon={<FaPaperPlane />}
            isDisabled={!message.trim() && attachments.length === 0}
            aria-label="Send message"
          />
        </HStack>
      </VStack>
    </form>
  );
};

export default MessageInput;