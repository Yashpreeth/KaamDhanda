import React from 'react';
import {
  Box,
  Container,
  Grid,
  GridItem,
  Button,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  VStack,
  Skeleton
} from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import { useQuery } from '../hooks/useApi';
import { reviewsAPI } from '../services/api';
import ReviewList from './ReviewList';
import ReviewStats from './ReviewStats';
import ReviewForm from './ReviewForm';

const ReviewPage = () => {
  const { companyId } = useParams();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const {
    data: stats,
    loading: statsLoading,
    refresh: refreshStats
  } = useQuery(() => reviewsAPI.getReviewStats(companyId));

  const handleReviewSubmitted = () => {
    onClose();
    refreshStats();
  };

  return (
    <Container maxW="container.xl" py={8}>
      <Grid templateColumns={{ base: '1fr', lg: '300px 1fr' }} gap={8}>
        <GridItem>
          <VStack spacing={6}>
            <Button
              width="full"
              colorScheme="blue"
              size="lg"
              onClick={onOpen}
            >
              Write a Review
            </Button>

            <Box width="full">
              <ReviewStats stats={stats} loading={statsLoading} />
            </Box>
          </VStack>
        </GridItem>

        <GridItem>
          <ReviewList companyId={companyId} />
        </GridItem>
      </Grid>

      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Write a Review</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <ReviewForm
              companyId={companyId}
              onSuccess={handleReviewSubmitted}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default ReviewPage;