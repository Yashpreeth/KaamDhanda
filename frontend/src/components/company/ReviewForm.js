import React from 'react';
import {
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Button,
  Text,
  Icon,
  Box,
  RadioGroup,
  Radio,
  Stack,
  Divider,
  useColorModeValue,
  Select,
  Checkbox
} from '@chakra-ui/react';
import { MdStar, MdStarBorder } from 'react-icons/md';
import { useForm, Controller } from 'react-hook-form';

const EMPLOYMENT_STATUS = [
  'Current Employee',
  'Former Employee',
  'Intern',
  'Contract Worker'
];

const RATING_CATEGORIES = {
  workLifeBalance: 'Work-Life Balance',
  compensation: 'Salary & Benefits',
  jobSecurity: 'Job Security',
  management: 'Management',
  culture: 'Company Culture',
  careerGrowth: 'Career Growth'
};

const StarRating = ({ value, onChange, size = "md" }) => {
  const [hover, setHover] = React.useState(null);
  const activeColor = useColorModeValue('yellow.400', 'yellow.200');
  const inactiveColor = useColorModeValue('gray.300', 'gray.600');
  
  const starSizes = {
    sm: 5,
    md: 6,
    lg: 8
  };

  return (
    <HStack spacing={1}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon
          key={star}
          as={star <= (hover || value) ? MdStar : MdStarBorder}
          boxSize={starSizes[size]}
          color={star <= (hover || value) ? activeColor : inactiveColor}
          cursor="pointer"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(null)}
        />
      ))}
    </HStack>
  );
};

const ReviewForm = ({
  companyId,
  onSubmit,
  onCancel,
  initialData = null,
  isEditing = false
}) => {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      rating: initialData?.rating || 0,
      title: initialData?.title || '',
      content: initialData?.content || '',
      pros: initialData?.pros || '',
      cons: initialData?.cons || '',
      employmentStatus: initialData?.employmentStatus || '',
      position: initialData?.position || '',
      isCurrentEmployee: initialData?.isCurrentEmployee || false,
      yearsEmployed: initialData?.yearsEmployed || '',
      location: initialData?.location || '',
      recommendToFriend: initialData?.recommendToFriend || null,
      categoryRatings: initialData?.categoryRatings || Object.keys(RATING_CATEGORIES).reduce((acc, key) => ({
        ...acc,
        [key]: 0
      }), {})
    }
  });

  return (
    <form onSubmit={handleSubmit((data) => onSubmit({ ...data, companyId }))}>
      <VStack spacing={6} align="stretch">
        {/* Overall Rating */}
        <FormControl isInvalid={errors.rating}>
          <FormLabel>Overall Rating *</FormLabel>
          <Controller
            name="rating"
            control={control}
            rules={{ required: 'Please provide an overall rating' }}
            render={({ field: { value, onChange } }) => (
              <StarRating value={value} onChange={onChange} size="lg" />
            )}
          />
          <FormErrorMessage>{errors.rating?.message}</FormErrorMessage>
        </FormControl>

        {/* Employment Details */}
        <FormControl isInvalid={errors.employmentStatus}>
          <FormLabel>Employment Status *</FormLabel>
          <Select
            {...register('employmentStatus', {
              required: 'Please select your employment status'
            })}
          >
            <option value="">Select status</option>
            {EMPLOYMENT_STATUS.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </Select>
          <FormErrorMessage>{errors.employmentStatus?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.position}>
          <FormLabel>Job Title *</FormLabel>
          <Input
            {...register('position', {
              required: 'Please provide your job title'
            })}
            placeholder="e.g., Software Engineer"
          />
          <FormErrorMessage>{errors.position?.message}</FormErrorMessage>
        </FormControl>

        <HStack>
          <FormControl>
            <FormLabel>Years of Employment</FormLabel>
            <Input
              {...register('yearsEmployed')}
              placeholder="e.g., 2.5"
              type="number"
              step="0.5"
            />
          </FormControl>

          <FormControl>
            <FormLabel>Location</FormLabel>
            <Input
              {...register('location')}
              placeholder="e.g., New York, NY"
            />
          </FormControl>
        </HStack>

        {/* Review Content */}
        <FormControl isInvalid={errors.title}>
          <FormLabel>Review Title *</FormLabel>
          <Input
            {...register('title', {
              required: 'Please provide a title for your review',
              minLength: {
                value: 10,
                message: 'Title should be at least 10 characters'
              }
            })}
            placeholder="Summarize your experience"
          />
          <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.content}>
          <FormLabel>Your Review *</FormLabel>
          <Textarea
            {...register('content', {
              required: 'Please write your review',
              minLength: {
                value: 50,
                message: 'Review should be at least 50 characters'
              }
            })}
            placeholder="Share your experience working at this company"
            rows={6}
          />
          <FormErrorMessage>{errors.content?.message}</FormErrorMessage>
        </FormControl>

        {/* Pros & Cons */}
        <FormControl isInvalid={errors.pros}>
          <FormLabel>Pros</FormLabel>
          <Textarea
            {...register('pros')}
            placeholder="What did you like about working here?"
            rows={3}
          />
          <FormErrorMessage>{errors.pros?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.cons}>
          <FormLabel>Cons</FormLabel>
          <Textarea
            {...register('cons')}
            placeholder="What didn't you like about working here?"
            rows={3}
          />
          <FormErrorMessage>{errors.cons?.message}</FormErrorMessage>
        </FormControl>

        {/* Category Ratings */}
        <Box>
          <Text fontWeight="medium" mb={4}>Rate specific aspects:</Text>
          <Stack spacing={4}>
            {Object.entries(RATING_CATEGORIES).map(([key, label]) => (
              <FormControl key={key}>
                <HStack justify="space-between">
                  <FormLabel mb={0}>{label}</FormLabel>
                  <Controller
                    name={`categoryRatings.${key}`}
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <StarRating value={value} onChange={onChange} size="sm" />
                    )}
                  />
                </HStack>
              </FormControl>
            ))}
          </Stack>
        </Box>

        {/* Recommendation */}
        <FormControl>
          <FormLabel>Would you recommend working here to a friend?</FormLabel>
          <Controller
            name="recommendToFriend"
            control={control}
            render={({ field: { value, onChange } }) => (
              <RadioGroup value={value} onChange={onChange}>
                <Stack direction="row" spacing={4}>
                  <Radio value={true}>Yes</Radio>
                  <Radio value={false}>No</Radio>
                </Stack>
              </RadioGroup>
            )}
          />
        </FormControl>

        {/* Authenticity Declaration */}
        <Box p={4} bg={useColorModeValue('gray.50', 'gray.700')} borderRadius="md">
          <VStack align="start" spacing={2}>
            <Checkbox
              {...register('authenticity', {
                required: 'Please confirm your review is authentic'
              })}
            >
              I confirm this is a genuine review based on my personal experience
            </Checkbox>
            <Text fontSize="sm" color="gray.500">
              Your review will be public and should follow our community guidelines
            </Text>
          </VStack>
        </Box>

        <Divider />

        {/* Action Buttons */}
        <HStack justify="flex-end" spacing={4}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            type="submit"
            colorScheme="blue"
            isLoading={isSubmitting}
            loadingText="Submitting..."
          >
            {isEditing ? 'Update Review' : 'Submit Review'}
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};

export default ReviewForm;