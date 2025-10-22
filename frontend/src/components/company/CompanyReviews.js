import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Avatar,
  Icon,
  Button,
  useColorModeValue,
  Stack,
  Progress,
  Flex,
  Divider,
  Badge,
  Select,
  Input,
  InputGroup,
  InputLeftElement,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Container,
  Skeleton,
  useToast
} from '@chakra-ui/react';
import {
  MdStar,
  MdStarBorder,
  MdThumbUp,
  MdThumbDown,
  MdFlag,
  MdSearch,
  MdFilterList,
  MdMoreVert,
  MdVerified,
  MdWork
} from 'react-icons/md';
import { format } from 'date-fns';
import { ReviewForm } from './ReviewForm';

const RatingStars = ({ rating, size = "md" }) => {
  const starSizes = {
    sm: 4,
    md: 5,
    lg: 6
  };
  
  return (
    <HStack spacing={1}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          as={star <= rating ? MdStar : MdStarBorder}
          color={star <= rating ? "yellow.400" : "gray.300"}
          boxSize={starSizes[size]}
        />
      ))}
    </HStack>
  );
};

const RatingBreakdown = ({ ratings }) => {
  const total = Object.values(ratings).reduce((acc, curr) => acc + curr, 0);
  
  return (
    <VStack spacing={2} align="stretch">
      {[5, 4, 3, 2, 1].map((rating) => (
        <HStack key={rating} spacing={4}>
          <Text fontSize="sm" minW="60px">
            {rating} stars
          </Text>
          <Progress
            value={(ratings[rating] / total) * 100}
            size="sm"
            colorScheme={rating > 3 ? "green" : rating === 3 ? "yellow" : "red"}
            flex={1}
          />
          <Text fontSize="sm" minW="40px">
            {ratings[rating] || 0}
          </Text>
        </HStack>
      ))}
    </VStack>
  );
};

const ReviewCard = ({ review, onVoteHelpful, onVoteUnhelpful, onReport }) => {
  const cardBg = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.600', 'gray.300');

  return (
    <Box
      p={6}
      borderWidth="1px"
      borderRadius="lg"
      bg={cardBg}
      borderColor={borderColor}
    >
      <Stack direction={{ base: 'column', md: 'row' }} spacing={4}>
        <VStack align="start" flex={1} spacing={4}>
          {/* Header */}
          <HStack justify="space-between" width="full">
            <HStack spacing={4}>
              <Avatar size="sm" name={review.authorName} src={review.authorAvatar} />
              <VStack align="start" spacing={0}>
                <HStack>
                  <Text fontWeight="bold">{review.authorName}</Text>
                  {review.isVerified && (
                    <Icon as={MdVerified} color="blue.500" />
                  )}
                </HStack>
                <Text fontSize="sm" color={textColor}>
                  {review.position} · {review.employmentStatus}
                </Text>
              </VStack>
            </HStack>
            <Menu>
              <MenuButton
                as={Button}
                variant="ghost"
                size="sm"
                rightIcon={<MdMoreVert />}
              >
                Actions
              </MenuButton>
              <MenuList>
                <MenuItem
                  icon={<Icon as={MdFlag} />}
                  onClick={() => onReport(review.id)}
                >
                  Report Review
                </MenuItem>
              </MenuList>
            </Menu>
          </HStack>

          {/* Rating */}
          <HStack spacing={2}>
            <RatingStars rating={review.rating} size="lg" />
            <Text fontWeight="bold">
              {review.rating.toFixed(1)}
            </Text>
          </HStack>

          {/* Review Content */}
          <VStack align="start" spacing={3}>
            <Heading size="md">{review.title}</Heading>
            <Text>{review.content}</Text>
          </VStack>

          {/* Pros & Cons */}
          {(review.pros || review.cons) && (
            <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={4} width="full">
              {review.pros && (
                <VStack align="start" spacing={2}>
                  <Text fontWeight="bold" color="green.500">Pros</Text>
                  <Text>{review.pros}</Text>
                </VStack>
              )}
              {review.cons && (
                <VStack align="start" spacing={2}>
                  <Text fontWeight="bold" color="red.500">Cons</Text>
                  <Text>{review.cons}</Text>
                </VStack>
              )}
            </Grid>
          )}

          {/* Categories */}
          {review.ratings && (
            <HStack spacing={4} wrap="wrap">
              {Object.entries(review.ratings).map(([category, rating]) => (
                <HStack key={category} spacing={1}>
                  <Text fontSize="sm">{category}:</Text>
                  <RatingStars rating={rating} size="sm" />
                </HStack>
              ))}
            </HStack>
          )}

          {/* Footer */}
          <HStack spacing={4} color={textColor}>
            <Text fontSize="sm">
              Posted on {format(new Date(review.date), 'MMM dd, yyyy')}
            </Text>
            <HStack>
              <Button
                size="sm"
                leftIcon={<Icon as={MdThumbUp} />}
                variant="ghost"
                onClick={() => onVoteHelpful(review.id)}
              >
                Helpful ({review.helpfulVotes})
              </Button>
              <Button
                size="sm"
                leftIcon={<Icon as={MdThumbDown} />}
                variant="ghost"
                onClick={() => onVoteUnhelpful(review.id)}
              >
                Not Helpful ({review.unhelpfulVotes})
              </Button>
            </HStack>
          </HStack>
        </VStack>
      </Stack>
    </Box>
  );
};

const CompanyReviews = ({
  companyId,
  companyName,
  reviews = [],
  statistics = {},
  isLoading = false,
  error = null,
  onAddReview,
  onVoteHelpful,
  onVoteUnhelpful,
  onReport,
  onFilterChange,
  onSort,
  hasMore = false,
  onLoadMore
}) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const [filterRating, setFilterRating] = React.useState('');
  const [sortBy, setSortBy] = React.useState('recent');
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleAddReview = async (reviewData) => {
    try {
      await onAddReview(reviewData);
      onClose();
      toast({
        title: 'Review submitted successfully',
        status: 'success',
        duration: 2000
      });
    } catch (error) {
      toast({
        title: 'Error submitting review',
        description: error.message,
        status: 'error',
        duration: 3000
      });
    }
  };

  const handleFilterChange = (rating) => {
    setFilterRating(rating);
    onFilterChange({ rating, search: searchQuery, sortBy });
  };

  const handleSort = (value) => {
    setSortBy(value);
    onSort(value);
  };

  const handleSearch = (value) => {
    setSearchQuery(value);
    onFilterChange({ rating: filterRating, search: value, sortBy });
  };

  if (error) {
    return (
      <Container maxW="4xl" py={8}>
        <Text color="red.500" textAlign="center">{error}</Text>
      </Container>
    );
  }

  return (
    <Container maxW="4xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Header with Statistics */}
        <Box
          p={6}
          borderWidth="1px"
          borderRadius="lg"
          bg={useColorModeValue('white', 'gray.700')}
        >
          <Stack
            direction={{ base: 'column', md: 'row' }}
            spacing={8}
            align="center"
          >
            <VStack align="start" spacing={2}>
              <Heading size="lg">Reviews for {companyName}</Heading>
              <HStack spacing={2}>
                <RatingStars rating={statistics.averageRating || 0} size="lg" />
                <Text fontSize="2xl" fontWeight="bold">
                  {statistics.averageRating?.toFixed(1) || '0.0'}
                </Text>
                <Text color="gray.500">
                  ({statistics.totalReviews || 0} reviews)
                </Text>
              </HStack>
              {statistics.recommendationPercentage && (
                <Text>
                  {statistics.recommendationPercentage}% of reviewers recommend working here
                </Text>
              )}
            </VStack>

            <Box flex={1}>
              <RatingBreakdown ratings={statistics.ratingBreakdown || {}} />
            </Box>

            <Button
              colorScheme="blue"
              leftIcon={<Icon as={MdWork} />}
              onClick={onOpen}
            >
              Write a Review
            </Button>
          </Stack>
        </Box>

        {/* Filters */}
        <HStack spacing={4} wrap="wrap">
          <InputGroup maxW="300px">
            <InputLeftElement>
              <Icon as={MdSearch} color="gray.400" />
            </InputLeftElement>
            <Input
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </InputGroup>

          <Select
            placeholder="Filter by rating"
            value={filterRating}
            onChange={(e) => handleFilterChange(e.target.value)}
            maxW="200px"
          >
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </Select>

          <Select
            placeholder="Sort by"
            value={sortBy}
            onChange={(e) => handleSort(e.target.value)}
            maxW="200px"
          >
            <option value="recent">Most Recent</option>
            <option value="helpful">Most Helpful</option>
            <option value="highest">Highest Rated</option>
            <option value="lowest">Lowest Rated</option>
          </Select>
        </HStack>

        {/* Reviews List */}
        <VStack spacing={4} align="stretch">
          {isLoading ? (
            Array(3).fill(0).map((_, index) => (
              <Skeleton key={index} height="200px" />
            ))
          ) : reviews.length === 0 ? (
            <Box textAlign="center" py={8}>
              <Text>No reviews yet. Be the first to review!</Text>
            </Box>
          ) : (
            <>
              {reviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onVoteHelpful={onVoteHelpful}
                  onVoteUnhelpful={onVoteUnhelpful}
                  onReport={onReport}
                />
              ))}
              {hasMore && (
                <Button
                  onClick={onLoadMore}
                  variant="outline"
                  isLoading={isLoading}
                >
                  Load More Reviews
                </Button>
              )}
            </>
          )}
        </VStack>
      </VStack>

      {/* Review Form Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Write a Review for {companyName}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <ReviewForm
              companyId={companyId}
              onSubmit={handleAddReview}
              onCancel={onClose}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default CompanyReviews;