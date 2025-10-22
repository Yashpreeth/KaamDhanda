import React from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Progress,
  Stat,
  StatLabel,
  StatNumber,
  StatGroup,
  Icon,
  Skeleton
} from '@chakra-ui/react';
import { StarIcon } from '@chakra-ui/icons';

const RatingStar = ({ rating }) => (
  <HStack spacing={1}>
    <Icon as={StarIcon} color="yellow.400" w={6} h={6} />
    <Text fontSize="xl" fontWeight="bold">
      {rating.toFixed(1)}
    </Text>
  </HStack>
);

const RatingBar = ({ label, value, total }) => {
  const percentage = (value / total) * 100;
  
  return (
    <HStack spacing={4} width="full">
      <Text fontSize="sm" width="24px">
        {label}
      </Text>
      <Progress
        value={percentage}
        size="sm"
        width="full"
        colorScheme="yellow"
        borderRadius="full"
      />
      <Text fontSize="sm" width="40px">
        {value}
      </Text>
    </HStack>
  );
};

const ReviewStats = ({ stats, loading }) => {
  if (loading) {
    return (
      <Box p={6} bg="white" borderRadius="lg" shadow="sm">
        <VStack spacing={6} align="stretch">
          <Skeleton height="100px" />
          <Skeleton height="200px" />
        </VStack>
      </Box>
    );
  }

  const {
    averageRating,
    totalReviews,
    recommendationPercentage,
    ratingDistribution,
    categoryAverages
  } = stats;

  return (
    <Box p={6} bg="white" borderRadius="lg" shadow="sm">
      <VStack spacing={6} align="stretch">
        {/* Overall Rating */}
        <HStack spacing={8} align="flex-start">
          <VStack align="flex-start" spacing={2}>
            <Text fontSize="sm" color="gray.600">
              Overall Rating
            </Text>
            <RatingStar rating={averageRating} />
            <Text fontSize="sm" color="gray.500">
              {totalReviews} reviews
            </Text>
          </VStack>

          <VStack align="flex-start" spacing={2}>
            <Text fontSize="sm" color="gray.600">
              Recommend to a Friend
            </Text>
            <Text fontSize="xl" fontWeight="bold">
              {recommendationPercentage}%
            </Text>
          </VStack>
        </HStack>

        {/* Rating Distribution */}
        <Box>
          <Text fontSize="sm" color="gray.600" mb={4}>
            Rating Distribution
          </Text>
          <VStack spacing={2}>
            {[5, 4, 3, 2, 1].map((rating) => (
              <RatingBar
                key={rating}
                label={rating}
                value={ratingDistribution[rating] || 0}
                total={totalReviews}
              />
            ))}
          </VStack>
        </Box>

        {/* Category Ratings */}
        <Box>
          <Text fontSize="sm" color="gray.600" mb={4}>
            Category Ratings
          </Text>
          <StatGroup>
            <VStack spacing={4} width="full">
              {Object.entries(categoryAverages).map(([category, rating]) => (
                <Stat key={category}>
                  <StatLabel fontSize="sm" color="gray.600">
                    {category
                      .split(/(?=[A-Z])/)
                      .join(' ')
                      .replace(/^\w/, (c) => c.toUpperCase())}
                  </StatLabel>
                  <StatNumber>
                    <RatingStar rating={rating} />
                  </StatNumber>
                </Stat>
              ))}
            </VStack>
          </StatGroup>
        </Box>
      </VStack>
    </Box>
  );
};

export default ReviewStats;