import React from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  VStack,
  Heading,
  Text,
  Grid,
  IconButton,
  Select,
  useToast,
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionPanel,
  AccordionIcon
} from '@chakra-ui/react';
import { AddIcon, DeleteIcon, EditIcon } from '@chakra-ui/icons';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  addCustomSection,
  updateCustomSection,
  removeCustomSection,
  selectCustomSections
} from '../../../redux/slices/resumeBuilderSlice';

const sectionTypes = [
  'Certifications',
  'Awards',
  'Publications',
  'Languages',
  'Volunteer Work',
  'Interests',
  'References',
  'Custom Section'
];

const AdditionalSectionsForm = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const customSections = useSelector(selectCustomSections);
  const [editingSection, setEditingSection] = React.useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch
  } = useForm();

  const selectedType = watch('type');

  const getDefaultFields = (type) => {
    switch (type) {
      case 'Certifications':
        return ['name', 'issuer', 'date', 'url'];
      case 'Awards':
        return ['title', 'issuer', 'date', 'description'];
      case 'Publications':
        return ['title', 'publisher', 'date', 'url', 'description'];
      case 'Languages':
        return ['language', 'proficiency'];
      case 'Volunteer Work':
        return ['organization', 'role', 'startDate', 'endDate', 'description'];
      case 'References':
        return ['name', 'title', 'company', 'email', 'phone'];
      default:
        return ['title', 'description'];
    }
  };

  const getFieldLabel = (field) => {
    const labels = {
      name: 'Name',
      issuer: 'Issuer',
      date: 'Date',
      url: 'URL',
      title: 'Title',
      publisher: 'Publisher',
      description: 'Description',
      language: 'Language',
      proficiency: 'Proficiency Level',
      organization: 'Organization',
      role: 'Role',
      startDate: 'Start Date',
      endDate: 'End Date',
      company: 'Company',
      email: 'Email',
      phone: 'Phone'
    };
    return labels[field] || field.charAt(0).toUpperCase() + field.slice(1);
  };

  const onSubmit = (data) => {
    const fields = getDefaultFields(data.type);
    const formattedData = {
      type: data.type,
      title: data.type === 'Custom Section' ? data.sectionTitle : data.type,
      items: [{
        ...fields.reduce((acc, field) => ({
          ...acc,
          [field]: data[field]
        }), {})
      }]
    };

    if (editingSection) {
      dispatch(updateCustomSection({
        index: editingSection.index,
        data: {
          ...editingSection.section,
          items: [...editingSection.section.items, ...formattedData.items]
        }
      }));
      setEditingSection(null);
    } else {
      dispatch(addCustomSection(formattedData));
    }

    toast({
      title: editingSection ? 'Item Added' : 'Section Created',
      status: 'success',
      duration: 2000,
    });
    reset();
  };

  const handleDelete = (sectionIndex, itemIndex) => {
    const section = customSections[sectionIndex];
    const updatedItems = section.items.filter((_, index) => index !== itemIndex);

    if (updatedItems.length === 0) {
      dispatch(removeCustomSection(sectionIndex));
    } else {
      dispatch(updateCustomSection({
        index: sectionIndex,
        data: { ...section, items: updatedItems }
      }));
    }

    toast({
      title: 'Item Removed',
      status: 'info',
      duration: 2000,
    });
  };

  return (
    <Box p={4}>
      <Heading size="lg" mb={6}>Additional Sections</Heading>

      {/* Sections List */}
      <Accordion allowMultiple mb={8}>
        {customSections.map((section, sectionIndex) => (
          <AccordionItem key={sectionIndex}>
            <AccordionButton>
              <Box flex="1" textAlign="left">
                <Text fontWeight="bold">{section.title}</Text>
              </Box>
              <AccordionIcon />
            </AccordionButton>
            <AccordionPanel>
              <VStack spacing={4} align="stretch">
                {section.items.map((item, itemIndex) => (
                  <Grid
                    key={itemIndex}
                    templateColumns="1fr auto"
                    gap={4}
                    p={4}
                    border="1px"
                    borderColor="gray.200"
                    borderRadius="md"
                  >
                    <Box>
                      {Object.entries(item).map(([key, value]) => (
                        <Text key={key}>
                          <strong>{getFieldLabel(key)}:</strong> {value}
                        </Text>
                      ))}
                    </Box>
                    <Box>
                      <IconButton
                        icon={<DeleteIcon />}
                        onClick={() => handleDelete(sectionIndex, itemIndex)}
                        colorScheme="red"
                        aria-label="Delete item"
                      />
                    </Box>
                  </Grid>
                ))}
                <Button
                  onClick={() => setEditingSection({
                    index: sectionIndex,
                    section
                  })}
                  colorScheme="blue"
                  size="sm"
                >
                  Add Item
                </Button>
              </VStack>
            </AccordionPanel>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Add Section Form */}
      <Box as="form" onSubmit={handleSubmit(onSubmit)}>
        <VStack spacing={4} align="stretch">
          <FormControl isRequired isInvalid={errors.type}>
            <FormLabel>Section Type</FormLabel>
            <Select
              {...register('type', { required: 'Section type is required' })}
              placeholder="Select section type"
            >
              {sectionTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
          </FormControl>

          {selectedType === 'Custom Section' && (
            <FormControl isRequired isInvalid={errors.sectionTitle}>
              <FormLabel>Section Title</FormLabel>
              <Input
                {...register('sectionTitle', {
                  required: 'Section title is required for custom sections'
                })}
                placeholder="Enter section title"
              />
            </FormControl>
          )}

          {selectedType && getDefaultFields(selectedType).map(field => (
            <FormControl
              key={field}
              isRequired
              isInvalid={errors[field]}
            >
              <FormLabel>{getFieldLabel(field)}</FormLabel>
              {field.includes('description') ? (
                <Textarea
                  {...register(field, { required: `${getFieldLabel(field)} is required` })}
                  placeholder={`Enter ${field}`}
                />
              ) : field.includes('date') ? (
                <Input
                  {...register(field, { required: `${getFieldLabel(field)} is required` })}
                  type="date"
                />
              ) : (
                <Input
                  {...register(field, { required: `${getFieldLabel(field)} is required` })}
                  placeholder={`Enter ${field}`}
                />
              )}
            </FormControl>
          ))}

          <Button
            type="submit"
            colorScheme="blue"
            leftIcon={<AddIcon />}
          >
            {editingSection ? 'Add Item' : 'Create Section'}
          </Button>
        </VStack>
      </Box>
    </Box>
  );
};

export default AdditionalSectionsForm;