import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Input,
  Select,
  Checkbox,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  Button,
  Text,
  Collapse,
  useDisclosure,
  SimpleGrid,
  useToast,
} from '@chakra-ui/react';
import { ChevronDownIcon, ChevronUpIcon, SearchIcon, StarIcon } from '@chakra-ui/icons';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateFilters,
  resetFilters,
  saveSearch,
  selectFilters,
  selectSavedSearches,
} from '../../redux/slices/advancedSearchSlice';

const AdvancedSearchFilters = ({ onSearch }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { isOpen, onToggle } = useDisclosure();
  
  const filters = useSelector(selectFilters);
  const savedSearches = useSelector(selectSavedSearches);

  const [localFilters, setLocalFilters] = useState(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleInputChange = (field, value) => {
    setLocalFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleArrayInputChange = (field, value, isChecked) => {
    setLocalFilters(prev => ({
      ...prev,
      [field]: isChecked
        ? [...prev[field], value]
        : prev[field].filter(item => item !== value)
    }));
  };

  const handleSalaryRangeChange = (values) => {
    setLocalFilters(prev => ({
      ...prev,
      salaryRange: values
    }));
  };

  const handleSearch = () => {
    dispatch(updateFilters(localFilters));
    onSearch(localFilters);
  };

  const handleReset = () => {
    dispatch(resetFilters());
    setLocalFilters(filters);
  };

  const handleSaveSearch = async () => {
    try {
      await dispatch(saveSearch({
        name: 'Search ' + (savedSearches.length + 1),
        filters: localFilters,
        timestamp: new Date().toISOString()
      })).unwrap();
      
      toast({
        title: 'Search saved successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: 'Failed to save search',
        description: error.message,
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <Box w="100%" p={4} borderWidth="1px" borderRadius="lg">
      <HStack spacing={4} mb={4}>
        <Input
          placeholder="Search jobs..."
          value={localFilters.keyword}
          onChange={(e) => handleInputChange('keyword', e.target.value)}
        />
        <Input
          placeholder="Location"
          value={localFilters.location}
          onChange={(e) => handleInputChange('location', e.target.value)}
        />
        <Button
          leftIcon={<SearchIcon />}
          colorScheme="blue"
          onClick={handleSearch}
        >
          Search
        </Button>
        <Button onClick={onToggle}>
          {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
          Advanced Filters
        </Button>
      </HStack>

      <Collapse in={isOpen} animateOpacity>
        <SimpleGrid columns={[1, 2, 3]} spacing={4}>
          {/* Job Type */}
          <Box>
            <Text fontWeight="bold" mb={2}>Job Type</Text>
            <VStack align="start">
              {['Full-time', 'Part-time', 'Contract', 'Internship'].map((type) => (
                <Checkbox
                  key={type}
                  isChecked={localFilters.jobType.includes(type)}
                  onChange={(e) => handleArrayInputChange('jobType', type, e.target.checked)}
                >
                  {type}
                </Checkbox>
              ))}
            </VStack>
          </Box>

          {/* Experience Level */}
          <Box>
            <Text fontWeight="bold" mb={2}>Experience Level</Text>
            <VStack align="start">
              {['Entry Level', 'Mid Level', 'Senior Level', 'Executive'].map((level) => (
                <Checkbox
                  key={level}
                  isChecked={localFilters.experienceLevel.includes(level)}
                  onChange={(e) => handleArrayInputChange('experienceLevel', level, e.target.checked)}
                >
                  {level}
                </Checkbox>
              ))}
            </VStack>
          </Box>

          {/* Workplace Type */}
          <Box>
            <Text fontWeight="bold" mb={2}>Workplace Type</Text>
            <VStack align="start">
              {['Remote', 'On-site', 'Hybrid'].map((type) => (
                <Checkbox
                  key={type}
                  isChecked={localFilters.workplaceType.includes(type)}
                  onChange={(e) => handleArrayInputChange('workplaceType', type, e.target.checked)}
                >
                  {type}
                </Checkbox>
              ))}
            </VStack>
          </Box>

          {/* Posted Date */}
          <Box>
            <Text fontWeight="bold" mb={2}>Posted Date</Text>
            <Select
              value={localFilters.postedDate}
              onChange={(e) => handleInputChange('postedDate', e.target.value)}
            >
              <option value="any">Any time</option>
              <option value="past24h">Past 24 hours</option>
              <option value="pastWeek">Past week</option>
              <option value="pastMonth">Past month</option>
            </Select>
          </Box>

          {/* Salary Range */}
          <Box>
            <Text fontWeight="bold" mb={2}>
              Salary Range (₹{localFilters.salaryRange[0]}K - ₹{localFilters.salaryRange[1]}K)
            </Text>
            <RangeSlider
              min={0}
              max={100}
              step={5}
              value={localFilters.salaryRange}
              onChange={handleSalaryRangeChange}
            >
              <RangeSliderTrack>
                <RangeSliderFilledTrack />
              </RangeSliderTrack>
              <RangeSliderThumb index={0} />
              <RangeSliderThumb index={1} />
            </RangeSlider>
          </Box>

          {/* Additional Options */}
          <Box>
            <Text fontWeight="bold" mb={2}>Additional Options</Text>
            <VStack align="start">
              <Checkbox
                isChecked={localFilters.visaSponsorship}
                onChange={(e) => handleInputChange('visaSponsorship', e.target.checked)}
              >
                Visa Sponsorship
              </Checkbox>
              <Checkbox
                isChecked={localFilters.isUrgent}
                onChange={(e) => handleInputChange('isUrgent', e.target.checked)}
              >
                Urgent Hiring
              </Checkbox>
              <Checkbox
                isChecked={localFilters.companiesFollowed}
                onChange={(e) => handleInputChange('companiesFollowed', e.target.checked)}
              >
                Companies I Follow
              </Checkbox>
            </VStack>
          </Box>
        </SimpleGrid>

        <HStack mt={4} spacing={4}>
          <Button onClick={handleReset} variant="ghost">
            Reset Filters
          </Button>
          <Button
            leftIcon={<StarIcon />}
            colorScheme="yellow"
            variant="solid"
            onClick={handleSaveSearch}
          >
            Save Search
          </Button>
        </HStack>
      </Collapse>
    </Box>
  );
};

export default AdvancedSearchFilters;