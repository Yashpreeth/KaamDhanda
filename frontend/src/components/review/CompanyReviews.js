import React, { useEffect, useState } from 'react';
import {
  VStack,
  HStack,
  Box,
  Text,
  Badge,
  Button,
  Icon,
  useColorModeValue,
  Progress,
  Select,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  IconButton,
  useToast,
  Flex,
  Divider,
  SimpleGrid,
  Tooltip,
} from '@chakra-ui/react';
import {
  MdThumbUp,
  MdThumbDown,
  MdFlag,
  MdMoreVert,
  MdEdit,
  MdDelete,
  MdVerified,
} from 'react-icons/md';
import { format } from 'date-fns';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCompanyReviews,
  voteReview,
  deleteReview,
  setFilter,
  selectReviews,
  selectStatistics,
  selectLoading,
  selectError,
  selectPagination,
  selectFilter,
} from '../../redux/slices/companyReviewsSlice';

const RatingDistribution = ({ distribution }) => {
  return (
    <VStack align="stretch" spacing={2}>
      {[5, 4, 3, 2, 1].map((rating) => (
        <HStack key={rating} spacing={3}>
          <Text fontSize="sm" width="8">
            {rating} ★
          </Text>
          <Progress
            value={(distribution[rating] || 0) * 100}
            size="sm"
            colorScheme={rating > 3 ? "green" : rating === 3 ? "yellow" : "red"}
            width="full"
          />
          <Text fontSize="sm" width="12">
            {Math.round((distribution[rating] || 0) * 100)}%
          </Text>
        </HStack>
      ))}
    </VStack>
  );
};

const CategoryRatings = ({ ratings }) => {
  return (
    <SimpleGrid columns={2} spacing={4}>
      {Object.entries(ratings).map(([category, rating]) => (
        <Box key={category}>
          <Text fontSize="sm" color="gray.600" mb={1}>
            {category
              .replace(/([A-Z])/g, ' $1')
              .replace(/^./, (str) => str.toUpperCase())}
          </Text>
          <HStack spacing={2}>
            <Progress
              value={(rating / 5) * 100}
              size="sm"
              colorScheme="blue"
              width="full"
            />
            <Text fontSize="sm" width="8">
              {rating.toFixed(1)}
            </Text>
          </HStack>
        </Box>
      ))}
    </SimpleGrid>
  );
};

const ReviewCard = ({ review, onEdit, onDelete }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const currentUser = useSelector(state => state.auth.user);

  const handleVote = async (reviewId, voteType) => {
    try {
      await dispatch(voteReview({
        companyId: review.companyId,
        reviewId,
        voteType
      })).unwrap();
    } catch (error) {
      toast({
        title: 'Failed to vote',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  const isAuthor = currentUser?.id === review.userId;

  return (
    <Box
      p={6}
      borderWidth="1px"
      borderRadius="lg"
      borderColor={borderColor}
    >
      <VStack align="stretch" spacing={4}>
        <HStack justify="space-between">
          <HStack>
            <Avatar
              size="sm"
              name={review.isAnonymous ? 'Anonymous' : review.authorName}
            />
            <VStack align="start" spacing={0}>
              <Text fontWeight="medium">
                {review.isAnonymous ? 'Anonymous' : review.authorName}
                {review.isVerified && (
                  <Tooltip label="Verified Employee">
                    <Icon as={MdVerified} color="green.500" ml={1} />
                  </Tooltip>
                )}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {review.jobTitle} | {review.location}
              </Text>
            </VStack>
          </HStack>
          {isAuthor && (
            <Menu>
              <MenuButton
                as={IconButton}
                icon={<MdMoreVert />}
                variant="ghost"
                size="sm"
              />
              <MenuList>
                <MenuItem icon={<MdEdit />} onClick={() => onEdit(review)}>
                  Edit Review
                </MenuItem>
                <MenuItem
                  icon={<MdDelete />}
                  onClick={() => onDelete(review.id)}
                  color="red.500"
                >
                  Delete Review
                </MenuItem>
              </MenuList>
            </Menu>
          )}
        </HStack>

        <HStack spacing={4}>
          <Badge colorScheme={review.employmentStatus === 'current' ? 'green' : 'gray'}>
            {review.employmentStatus === 'current' ? 'Current Employee' : 'Former Employee'}
          </Badge>
          <Text fontSize="sm" color="gray.600">
            {format(new Date(review.createdAt), 'MMM dd, yyyy')}
          </Text>
        </HStack>

        <Box>
          <Text fontSize="lg" fontWeight="semibold">
            {review.title}
          </Text>
          <HStack mt={2}>
            {[...Array(5)].map((_, i) => (
              <Icon
                key={i}
                as={MdStar}
                color={i < review.overallRating ? 'yellow.400' : 'gray.300'}
              />
            ))}
            <Text fontSize="sm" color="gray.600" ml={2}>
              {review.overallRating.toFixed(1)}
            </Text>
          </HStack>
        </Box>

        <SimpleGrid columns={2} spacing={4}>
          <Box>
            <Text fontWeight="medium" mb={2}>Pros</Text>
            <Text>{review.pros}</Text>
          </Box>
          <Box>
            <Text fontWeight="medium" mb={2}>Cons</Text>
            <Text>{review.cons}</Text>
          </Box>
        </SimpleGrid>

        {review.advice && (
          <Box>
            <Text fontWeight="medium" mb={2}>Advice to Management</Text>
            <Text>{review.advice}</Text>
          </Box>
        )}

        <Divider />

        <HStack justify="space-between">
          <HStack spacing={4}>
            <Button
              size="sm"
              leftIcon={<MdThumbUp />}
              variant={review.userVote === 'helpful' ? 'solid' : 'ghost'}
              onClick={() => handleVote(review.id, 'helpful')}
            >
              Helpful ({review.votes.helpful})
            </Button>
            <Button
              size="sm"
              leftIcon={<MdThumbDown />}
              variant={review.userVote === 'unhelpful' ? 'solid' : 'ghost'}
              onClick={() => handleVote(review.id, 'unhelpful')}
            >
              Not Helpful ({review.votes.unhelpful})
            </Button>
          </HStack>
          <IconButton
            icon={<MdFlag />}
            variant="ghost"
            size="sm"
            aria-label="Report review"
          />
        </HStack>
      </VStack>
    </Box>
  );
};

const CompanyReviews = ({ companyId }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState(null);

  const reviews = useSelector(selectReviews);
  const statistics = useSelector(selectStatistics);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);
  const { currentPage, totalPages } = useSelector(selectPagination);
  const currentFilter = useSelector(selectFilter);

  useEffect(() => {
    dispatch(fetchCompanyReviews({ companyId, page: 1 }));
  }, [dispatch, companyId]);

  const handleFilterChange = (newFilter) => {
    dispatch(setFilter(newFilter));
    dispatch(fetchCompanyReviews({ companyId, page: 1, filter: newFilter }));
  };

  const handleDelete = async (reviewId) => {
    try {
      await dispatch(deleteReview({ companyId, reviewId })).unwrap();
      toast({
        title: 'Review deleted successfully',
        status: 'success',
        duration: 3000,
      });
    } catch (error) {
      toast({
        title: 'Failed to delete review',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    }
  };

  if (error) {
    return (
      <Box textAlign="center" py={10}>
        <Text color="red.500">{error}</Text>
      </Box>
    );
  }

  return (
    <VStack spacing={6} align="stretch">
      {/* Statistics Section */}
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Text fontSize="xl" fontWeight="bold" mb={4}>
            Overall Rating
          </Text>
          <VStack align="center" spacing={2}>
            <Text fontSize="4xl" fontWeight="bold" color="blue.500">
              {statistics.averageRating.toFixed(1)}
            </Text>
            <Text fontSize="sm" color="gray.600">
              Based on {statistics.totalReviews} reviews
            </Text>
          </VStack>
        </Box>

        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Text fontSize="xl" fontWeight="bold" mb={4}>
            Rating Distribution
          </Text>
          <RatingDistribution distribution={statistics.ratingDistribution} />
        </Box>

        <Box p={6} borderWidth="1px" borderRadius="lg">
          <Text fontSize="xl" fontWeight="bold" mb={4}>
            Category Ratings
          </Text>
          <CategoryRatings ratings={statistics.categoryRatings} />
        </Box>
      </SimpleGrid>

      {/* Actions Section */}
      <HStack justify="space-between">
        <Select
          value={currentFilter}
          onChange={(e) => handleFilterChange(e.target.value)}
          width="200px"
        >
          <option value="recent">Most Recent</option>
          <option value="helpful">Most Helpful</option>
          <option value="rating-high">Highest Rated</option>
          <option value="rating-low">Lowest Rated</option>
        </Select>

        <Button
          colorScheme="blue"
          onClick={() => setShowReviewForm(true)}
        >
          Write a Review
        </Button>
      </HStack>

      {/* Reviews List */}
      {loading ? (
        <VStack spacing={4} py={10}>
          {[...Array(3)].map((_, i) => (
            <Box
              key={i}
              width="100%"
              height="200px"
              borderWidth="1px"
              borderRadius="lg"
              p={6}
            >
              <Text>Loading...</Text>
            </Box>
          ))}
        </VStack>
      ) : (
        <VStack spacing={4}>
          {reviews.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onEdit={setEditingReview}
              onDelete={handleDelete}
            />
          ))}
        </VStack>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <HStack justify="center" spacing={2} mt={6}>
          {[...Array(totalPages)].map((_, i) => (
            <Button
              key={i}
              size="sm"
              variant={currentPage === i + 1 ? 'solid' : 'outline'}
              colorScheme="blue"
              onClick={() => dispatch(fetchCompanyReviews({
                companyId,
                page: i + 1,
                filter: currentFilter
              }))}
            >
              {i + 1}
            </Button>
          ))}
        </HStack>
      )}

      {/* Review Form Modal */}
      {(showReviewForm || editingReview) && (
        <Modal
          isOpen={true}
          onClose={() => {
            setShowReviewForm(false);
            setEditingReview(null);
          }}
          size="xl"
        >
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>
              {editingReview ? 'Edit Review' : 'Write a Review'}
            </ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <ReviewForm
                companyId={companyId}
                existingReview={editingReview}
                onSuccess={() => {
                  setShowReviewForm(false);
                  setEditingReview(null);
                  dispatch(fetchCompanyReviews({
                    companyId,
                    page: 1,
                    filter: currentFilter
                  }));
                }}
              />
            </ModalBody>
          </ModalContent>
        </Modal>
      )}
    </VStack>
  );
};

export default CompanyReviews;