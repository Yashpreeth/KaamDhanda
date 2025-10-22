import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  Input,
  Button,
  Box,
  Text,
  useToast,
  FormErrorMessage,
  Icon,
  IconButton,
  HStack,
  Progress,
  useColorModeValue,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import { MdCloudUpload, MdDelete } from 'react-icons/md';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FORMATS = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

const schema = yup.object().shape({
  resume: yup
    .mixed()
    .required('Please upload a resume')
    .test('fileSize', 'File size is too large. Maximum size is 5MB.', (value) => {
      if (!value || !value[0]) return true;
      return value[0].size <= MAX_FILE_SIZE;
    })
    .test('fileFormat', 'Unsupported file format. Please upload PDF or DOC/DOCX files.', (value) => {
      if (!value || !value[0]) return true;
      return ALLOWED_FORMATS.includes(value[0].type);
    }),
});

const ResumeUploadForm = ({ candidateId, currentResume, onSubmit, onCancel }) => {
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [isUploading, setIsUploading] = React.useState(false);
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
  });

  const selectedFile = watch('resume');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const bgColor = useColorModeValue('gray.50', 'gray.700');
  const hoverBgColor = useColorModeValue('gray.100', 'gray.600');

  const onSubmitForm = async (data) => {
    try {
      setIsUploading(true);
      // Simulate upload progress
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 95) {
            clearInterval(interval);
            return prev;
          }
          return prev + 5;
        });
      }, 100);

      await onSubmit({
        candidateId,
        file: data.resume[0],
      });

      clearInterval(interval);
      setUploadProgress(100);

      toast({
        title: 'Resume Uploaded Successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      // Reset form and progress after successful upload
      setTimeout(() => {
        setUploadProgress(0);
        setIsUploading(false);
        reset();
      }, 1000);
    } catch (error) {
      setIsUploading(false);
      setUploadProgress(0);
      toast({
        title: 'Upload Failed',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)}>
      <VStack spacing={6} align="stretch">
        {currentResume && (
          <Alert status="info" borderRadius="md">
            <AlertIcon />
            <Box flex="1">
              <AlertTitle>Current Resume</AlertTitle>
              <AlertDescription display="block">
                {currentResume.name}
                <Text fontSize="sm" color="gray.500">
                  Uploaded on {new Date(currentResume.uploadDate).toLocaleDateString()}
                </Text>
              </AlertDescription>
            </Box>
          </Alert>
        )}

        <FormControl isInvalid={errors.resume}>
          <FormLabel>Upload Resume</FormLabel>
          <Input
            type="file"
            accept=".pdf,.doc,.docx"
            {...register('resume')}
            display="none"
            id="resume-upload"
          />
          <Box
            as="label"
            htmlFor="resume-upload"
            cursor="pointer"
            borderWidth={2}
            borderStyle="dashed"
            borderColor={borderColor}
            borderRadius="md"
            p={6}
            bg={bgColor}
            _hover={{ bg: hoverBgColor }}
            transition="all 0.2s"
          >
            <VStack spacing={2}>
              <Icon as={MdCloudUpload} w={10} h={10} color="gray.400" />
              <Text fontWeight="medium">
                {selectedFile && selectedFile[0]
                  ? selectedFile[0].name
                  : 'Drag and drop your resume here or click to browse'}
              </Text>
              <Text fontSize="sm" color="gray.500">
                Supported formats: PDF, DOC, DOCX (Max size: 5MB)
              </Text>
            </VStack>
          </Box>
          <FormErrorMessage>{errors.resume?.message}</FormErrorMessage>
        </FormControl>

        {isUploading && (
          <Box>
            <Text mb={2}>Uploading... {uploadProgress}%</Text>
            <Progress
              value={uploadProgress}
              size="sm"
              colorScheme="blue"
              borderRadius="full"
            />
          </Box>
        )}

        {selectedFile && selectedFile[0] && !isUploading && (
          <HStack spacing={4} mt={2}>
            <Text noOfLines={1} flex="1">
              Selected: {selectedFile[0].name}
            </Text>
            <IconButton
              icon={<Icon as={MdDelete} />}
              colorScheme="red"
              variant="ghost"
              onClick={() => reset()}
              aria-label="Remove selected file"
            />
          </HStack>
        )}

        <HStack justify="flex-end" spacing={4} pt={4}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            colorScheme="blue"
            type="submit"
            isLoading={isUploading}
            loadingText="Uploading..."
          >
            Upload Resume
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};

export { ResumeUploadForm };
export default ResumeUploadForm;