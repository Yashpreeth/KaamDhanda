import React from 'react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  FormControl,
  FormLabel,
  Select,
  Textarea,
  useToast,
} from '@chakra-ui/react';
import { useForm } from 'react-hook-form';
import axios from 'axios';

const REPORT_REASONS = [
  'Inappropriate content',
  'False information',
  'Confidential information',
  'Hate speech/discrimination',
  'Spam',
  'Other'
];

const ReportReviewModal = ({ isOpen, onClose, reviewId, companyId }) => {
  const toast = useToast();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm();

  const onSubmit = async (data) => {
    try {
      await axios.post(`/api/companies/${companyId}/reviews/${reviewId}/report`, data);
      
      toast({
        title: 'Report submitted successfully',
        description: 'We will review your report and take appropriate action.',
        status: 'success',
        duration: 3000,
      });
      
      reset();
      onClose();
    } catch (error) {
      toast({
        title: 'Failed to submit report',
        description: error.response?.data?.message || 'An error occurred',
        status: 'error',
        duration: 5000,
      });
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Report Review</ModalHeader>
        <ModalCloseButton />
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <ModalBody>
            <VStack spacing={4}>
              <FormControl isRequired isInvalid={errors.reason}>
                <FormLabel>Reason for reporting</FormLabel>
                <Select
                  {...register('reason', {
                    required: 'Please select a reason'
                  })}
                  placeholder="Select a reason"
                >
                  {REPORT_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </Select>
              </FormControl>

              <FormControl isRequired isInvalid={errors.description}>
                <FormLabel>Description</FormLabel>
                <Textarea
                  {...register('description', {
                    required: 'Please provide details',
                    minLength: {
                      value: 50,
                      message: 'Description should be at least 50 characters'
                    }
                  })}
                  placeholder="Please provide specific details about your concern"
                  rows={4}
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              colorScheme="red"
              isLoading={isSubmitting}
            >
              Submit Report
            </Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
};

export default ReportReviewModal;