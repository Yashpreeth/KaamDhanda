import React from 'react';
import {
  Box,
  VStack,
  Heading,
  FormControl,
  FormLabel,
  Input,
  Select,
  Checkbox,
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  Text,
  Button,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon,
  HStack,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem
} from '@chakra-ui/react';

const JobSearchFilters = ({ filters, onChange, onReset }) => {
  const [localFilters, setLocalFilters] = React.useState(filters);

  const handleChange = (field, value) => {
    const newFilters = {
      ...localFilters,
      [field]: value
    };
    setLocalFilters(newFilters);
    onChange(newFilters);
  };

  const handleReset = () => {
    const defaultFilters = {
      keyword: '',
      location: '',
      experienceMin: 0,
      experienceMax: 15,
      salaryMin: 0,
      salaryMax: 50,
      jobType: [],
      skills: [],
      postedWithin: ''
    };
    setLocalFilters(defaultFilters);
    onReset(defaultFilters);
  };

  const removeSkill = (skillToRemove) => {
    const newSkills = localFilters.skills.filter(skill => skill !== skillToRemove);
    handleChange('skills', newSkills);
  };

  const addSkill = (e) => {
    if (e.key === 'Enter' && e.target.value) {
      const newSkill = e.target.value.trim();
      if (!localFilters.skills.includes(newSkill)) {
        handleChange('skills', [...localFilters.skills, newSkill]);
      }
      e.target.value = '';
    }
  };

  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      p={4}
      bg="white"
      shadow="sm"
    >
      <VStack spacing={4} align="stretch">
        <Heading size="sm" mb={2}>Filters</Heading>

        <Accordion allowMultiple defaultIndex={[0, 1]}>
          {/* Basic Filters */}
          <AccordionItem>
            <AccordionButton>
              <Box flex="1" textAlign="left" fontWeight="medium">
                Basic Filters
              </Box>
              <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
              <VStack spacing={4}>
                <FormControl>
                  <FormLabel>Keywords</FormLabel>
                  <Input
                    placeholder="Job title, skills, or company"
                    value={localFilters.keyword}
                    onChange={(e) => handleChange('keyword', e.target.value)}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Location</FormLabel>
                  <Input
                    placeholder="City, state, or remote"
                    value={localFilters.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                  />
                </FormControl>

                <FormControl>
                  <FormLabel>Posted Within</FormLabel>
                  <Select
                    value={localFilters.postedWithin}
                    onChange={(e) => handleChange('postedWithin', e.target.value)}
                  >
                    <option value="">Any time</option>
                    <option value="24h">Last 24 hours</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                  </Select>
                </FormControl>
              </VStack>
            </AccordionPanel>
          </AccordionItem>

          {/* Advanced Filters */}
          <AccordionItem>
            <AccordionButton>
              <Box flex="1" textAlign="left" fontWeight="medium">
                Advanced Filters
              </Box>
              <AccordionIcon />
            </AccordionButton>
            <AccordionPanel pb={4}>
              <VStack spacing={4}>
                <FormControl>
                  <FormLabel>Experience (years)</FormLabel>
                  <RangeSlider
                    min={0}
                    max={15}
                    step={1}
                    value={[localFilters.experienceMin, localFilters.experienceMax]}
                    onChange={([min, max]) => {
                      handleChange('experienceMin', min);
                      handleChange('experienceMax', max);
                    }}
                  >
                    <RangeSliderTrack>
                      <RangeSliderFilledTrack />
                    </RangeSliderTrack>
                    <RangeSliderThumb index={0} />
                    <RangeSliderThumb index={1} />
                  </RangeSlider>
                  <Text fontSize="sm" color="gray.600" mt={2}>
                    {localFilters.experienceMin} - {localFilters.experienceMax} years
                  </Text>
                </FormControl>

                <FormControl>
                  <FormLabel>Annual Salary (LPA)</FormLabel>
                  <RangeSlider
                    min={0}
                    max={50}
                    step={1}
                    value={[localFilters.salaryMin, localFilters.salaryMax]}
                    onChange={([min, max]) => {
                      handleChange('salaryMin', min);
                      handleChange('salaryMax', max);
                    }}
                  >
                    <RangeSliderTrack>
                      <RangeSliderFilledTrack />
                    </RangeSliderTrack>
                    <RangeSliderThumb index={0} />
                    <RangeSliderThumb index={1} />
                  </RangeSlider>
                  <Text fontSize="sm" color="gray.600" mt={2}>
                    ₹{localFilters.salaryMin} - ₹{localFilters.salaryMax} LPA
                  </Text>
                </FormControl>

                <FormControl>
                  <FormLabel>Job Type</FormLabel>
                  <VStack align="start" spacing={2}>
                    {['Full-time', 'Part-time', 'Contract', 'Internship'].map((type) => (
                      <Checkbox
                        key={type}
                        isChecked={localFilters.jobType.includes(type)}
                        onChange={(e) => {
                          const newTypes = e.target.checked
                            ? [...localFilters.jobType, type]
                            : localFilters.jobType.filter(t => t !== type);
                          handleChange('jobType', newTypes);
                        }}
                      >
                        {type}
                      </Checkbox>
                    ))}
                  </VStack>
                </FormControl>

                <FormControl>
                  <FormLabel>Skills</FormLabel>
                  <Input
                    placeholder="Press Enter to add skills"
                    onKeyPress={addSkill}
                  />
                  <Wrap spacing={2} mt={2}>
                    {localFilters.skills.map((skill) => (
                      <WrapItem key={skill}>
                        <Tag size="md" borderRadius="full" variant="subtle" colorScheme="blue">
                          <TagLabel>{skill}</TagLabel>
                          <TagCloseButton onClick={() => removeSkill(skill)} />
                        </Tag>
                      </WrapItem>
                    ))}
                  </Wrap>
                </FormControl>
              </VStack>
            </AccordionPanel>
          </AccordionItem>
        </Accordion>

        <HStack spacing={4} justify="flex-end">
          <Button variant="ghost" onClick={handleReset}>
            Reset Filters
          </Button>
          <Button colorScheme="blue" onClick={() => onChange(localFilters)}>
            Apply Filters
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

export default JobSearchFilters;