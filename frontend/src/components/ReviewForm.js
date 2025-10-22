import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Select,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  SliderMark,
  Tooltip,
  Button,
  Text,
  useToast,
  Icon,
  RadioGroup,
  Radio,
  Stack
} from '@chakra-ui/react';
import { StarIcon } from '@chakra-ui/icons';
import { useForm, Controller } from 'react-hook-form';
import { useApiMutation } from '../hooks/useApi';
import { reviewsAPI } from '../services/api';

const RatingSlider = ({ value, onChange, label }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  
  return (
    <FormControl>
      <FormLabel>{label}</FormLabel>
      <HStack spacing={4} width="full">
        <Box width="200px">
          <Slider
            value={value}
            min={1}
            max={5}
            step={1}
            onChange={onChange}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            {[1, 2, 3, 4, 5].map((rating) => (
              <SliderMark
                key={rating}
                value={rating}
                mt="2"
                ml="-2.5"
                fontSize="sm"
              >
                <Icon
                  as={StarIcon}
                  color={rating <= value ? "yellow.400" : "gray.300"}
                  w={3}
                  h={3}
                />
              </SliderMark>
            ))}
            <SliderTrack>
              <SliderFilledTrack bg="yellow.400" />
            </SliderTrack>
            <Tooltip
              hasArrow
              bg="yellow.400"
              color="black"
              placement="top"
              isOpen={showTooltip}
              label={getRatingLabel(value)}
            >
              <SliderThumb boxSize={6}>
                <Icon as={StarIcon} color="yellow.400" w={3} h={3} />
              </SliderThumb>
            </Tooltip>
          </Slider>
        </Box>
        <HStack spacing={1}>
          <Text>{value}</Text>
          <Icon as={StarIcon} color="yellow.400" w={4} h={4} />
        </HStack>
      </HStack>
    </FormControl>
  );
};

const getRatingLabel = (value) => {
  switch (value) {
    case 1: return "Poor";
    case 2: return "Fair";
    case 3: return "Good";
    case 4: return "Very Good";
    case 5: return "Excellent";
    default: return "";
  }
};

const ReviewForm = ({ companyId, onSuccess, initialData }) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    review: initialData?.review || '',
    workLifeBalance: initialData?.workLifeBalance || 3,
    compensation: initialData?.compensation || 3,
    careerGrowth: initialData?.careerGrowth || 3,
    culture: initialData?.culture || 3,
    pros: initialData?.pros || '',
    cons: initialData?.cons || '',
    employmentStatus: initialData?.employmentStatus || 'current',
    jobTitle: initialData?.jobTitle || '',
    location: initialData?.location || '',
    employmentDuration: initialData?.employmentDuration || ''
  });

  const toast = useToast();

  const { execute: submitReview, loading } = useApiMutation(
    initialData 
      ? (data) => reviewsAPI.updateReview(initialData.id, data)
      : (data) => reviewsAPI.createReview(companyId, data),
    {
      onSuccess: () => {
        toast({
          title: initialData ? 'Review updated' : 'Review submitted',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        if (onSuccess) onSuccess();
      },
      errorMessage: initialData 
        ? 'Failed to update review' 
        : 'Failed to submit review'
    }
  );

  const handleChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSliderChange = (field) => (value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitReview(formData);
  };

  return (
    <Box as="form" onSubmit={handleSubmit}>
      <VStack spacing={4} align="stretch">
        <FormControl isRequired>
          <FormLabel>Title</FormLabel>
          <Input
            value={formData.title}
            onChange={handleChange('title')}
            placeholder="Sum up your experience"
          />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Review</FormLabel>
          <Textarea
            value={formData.review}
            onChange={handleChange('review')}
            placeholder="Share your experience in detail"
            minHeight="150px"
          />
        </FormControl>

        <RatingSlider
          label="Work-Life Balance"
          value={formData.workLifeBalance}
          onChange={handleSliderChange('workLifeBalance')}
        />

        <RatingSlider
          label="Compensation"
          value={formData.compensation}
          onChange={handleSliderChange('compensation')}
        />

        <RatingSlider
          label="Career Growth"
          value={formData.careerGrowth}
          onChange={handleSliderChange('careerGrowth')}
        />

        <RatingSlider
          label="Company Culture"
          value={formData.culture}
          onChange={handleSliderChange('culture')}
        />

        <FormControl>
          <FormLabel>Pros</FormLabel>
          <Textarea
            value={formData.pros}
            onChange={handleChange('pros')}
            placeholder="What did you like about working here?"
          />
        </FormControl>

        <FormControl>
          <FormLabel>Cons</FormLabel>
          <Textarea
            value={formData.cons}
            onChange={handleChange('cons')}
            placeholder="What didn't you like about working here?"
          />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Employment Status</FormLabel>
          <Select
            value={formData.employmentStatus}
            onChange={handleChange('employmentStatus')}
          >
            <option value="current">Current Employee</option>
            <option value="former">Former Employee</option>
          </Select>
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Job Title</FormLabel>
          <Input
            value={formData.jobTitle}
            onChange={handleChange('jobTitle')}
            placeholder="Your job title"
          />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Location</FormLabel>
          <Input
            value={formData.location}
            onChange={handleChange('location')}
            placeholder="Work location"
          />
        </FormControl>

        <FormControl isRequired>
          <FormLabel>Employment Duration</FormLabel>
          <Input
            value={formData.employmentDuration}
            onChange={handleChange('employmentDuration')}
            placeholder="How long have you worked here? (e.g., '2 years')"
          />
        </FormControl>

        <Button
          type="submit"
          colorScheme="blue"
          isLoading={loading}
          loadingText="Submitting..."
        >
          {initialData ? 'Update Review' : 'Submit Review'}
        </Button>
      </VStack>
    </Box>
  );
};

export default ReviewForm;