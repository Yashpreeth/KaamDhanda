import React from 'react';
import {
  VStack,
  Box,
  HStack,
  Text,
  Badge,
  Button,
  Icon,
  Flex,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Select,
  Skeleton
} from '@chakra-ui/react';
import { StarIcon, ThumbUpIcon } from '@chakra-ui/icons';
import { format } from 'date-fns';
import { useInfiniteScroll, useApiMutation } from '../hooks/useApi';
import { reviewsAPI } from '../services/api';
import ReviewForm from './ReviewForm';
import AppealForm from './AppealForm';

const RatingDisplay = ({ rating, label }) => (
  <HStack spacing={2}>
    <Text fontSize="sm" color="gray.600">{label}:</Text>
    <HStack spacing={1}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          as={StarIcon}
          color={star <= rating ? 'yellow.400' : 'gray.300'}
          w={3}
          h={3}
        />
      ))}
    </HStack>
  </HStack>
);

const ReviewCard = ({ review, onHelpfulClick, canAppeal, onAppealClick }) => {
  const { execute: markHelpful, loading: markingHelpful } = useApiMutation(
    () => reviewsAPI.markHelpful(review.id),
    {
      successMessage: 'Marked as helpful'
    }
  );

  const handleHelpfulClick = async () => {
    await markHelpful();
    if (onHelpfulClick) onHelpfulClick(review.id);
  };

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      p={4}
      bg="white"
      shadow="sm"
    >
      <HStack justifyContent="space-between" mb={2}>
        <Badge colorScheme="blue">{review.employmentStatus}</Badge>
        <Text fontSize="sm" color="gray.500">
          {format(new Date(review.createdAt), 'MMM d, yyyy')}
        </Text>
      </HStack>

      <Text fontWeight="bold" fontSize="lg" mb={2}>
        {review.title}
      </Text>

      <Text fontSize="sm" color="gray.600" mb={4}>
        {review.jobTitle} • {review.location}
      </Text>

      <VStack align="stretch" spacing={2} mb={4}>
        <RatingDisplay rating={review.workLifeBalance} label="Work-Life Balance" />
        <RatingDisplay rating={review.compensation} label="Compensation" />
        <RatingDisplay rating={review.careerGrowth} label="Career Growth" />
        <RatingDisplay rating={review.culture} label="Culture" />
      </VStack>

      <Text mb={4}>{review.review}</Text>

      {review.pros && (
        <Box mb={3}>
          <Text fontWeight="bold" color="green.600" mb={1}>Pros:</Text>
          <Text fontSize="sm">{review.pros}</Text>
        </Box>
      )}

      {review.cons && (
        <Box mb={4}>
          <Text fontWeight="bold" color="red.600" mb={1}>Cons:</Text>
          <Text fontSize="sm">{review.cons}</Text>
        </Box>
      )}

      <HStack justifyContent="space-between">
        <Button
          size="sm"
          leftIcon={<ThumbUpIcon />}
          variant="ghost"
          onClick={handleHelpfulClick}
          isLoading={markingHelpful}
        >
          Helpful ({review.helpfulCount})
        </Button>

        {canAppeal && (
          <Button
            size="sm"
            colorScheme="red"
            variant="outline"
            onClick={() => onAppealClick(review)}
          >
            Appeal Review
          </Button>
        )}
      </HStack>
    </Box>
  );
};

const ReviewList = ({ companyId, canAppeal = false }) => {
  const { isOpen: isAppealOpen, onOpen: openAppeal, onClose: closeAppeal } = useDisclosure();
  const [selectedReview, setSelectedReview] = React.useState(null);
  const [sortBy, setSortBy] = React.useState('newest');

  const {
    items: reviews,
    loading,
    hasMore,
    loadMore,
    refresh
  } = useInfiniteScroll(
    (params) => reviewsAPI.getReviews(companyId, { ...params, sort: sortBy }),
    { limit: 10 }
  );

  const handleAppealClick = (review) => {
    setSelectedReview(review);
    openAppeal();
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    refresh();
  };

  return (
    <Box>
      <HStack justifyContent="space-between" mb={4}>
        <Text fontSize="xl" fontWeight="bold">
          Reviews
        </Text>
        <Select
          width="200px"
          value={sortBy}
          onChange={handleSortChange}
        >
          <option value="newest">Most Recent</option>
          <option value="helpful">Most Helpful</option>
          <option value="rating">Highest Rated</option>
        </Select>
      </HStack>

      <VStack spacing={4} align="stretch">
        {loading && !reviews.length ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} height="300px" borderRadius="lg" />
          ))
        ) : (
          reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              canAppeal={canAppeal}
              onAppealClick={handleAppealClick}
            />
          ))
        )}
      </VStack>

      {hasMore && (
        <Flex justifyContent="center" mt={4}>
          <Button
            onClick={loadMore}
            isLoading={loading}
            loadingText="Loading..."
          >
            Load More Reviews
          </Button>
        </Flex>
      )}

      <Modal isOpen={isAppealOpen} onClose={closeAppeal} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Submit Appeal</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {selectedReview && (
              <AppealForm
                reviewId={selectedReview.id}
                onSuccess={() => {
                  closeAppeal();
                  setSelectedReview(null);
                }}
              />
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default ReviewList;