import React from 'react';
import {
  VStack,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  Textarea,
  Button,
  HStack,
  useToast,
  Box,
  Text,
  Image,
  IconButton,
  InputGroup,
  InputLeftElement,
  Tag,
  TagLabel,
  TagCloseButton,
  Wrap,
  WrapItem,
  Select
} from '@chakra-ui/react';
import {
  AddIcon,
  DeleteIcon,
  LinkIcon,
  PhoneIcon,
  EmailIcon
} from '@chakra-ui/icons';
import { useForm } from 'react-hook-form';
import { useApiMutation } from '../hooks/useApi';
import { companiesAPI } from '../services/api';

const COMPANY_SIZES = [
  '1-10', '11-50', '51-200', '201-500',
  '501-1000', '1001-5000', '5000+'
];

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education',
  'Manufacturing', 'Retail', 'Services', 'Other'
];

const CompanyEdit = ({ company, onSave, onCancel }) => {
  const toast = useToast();
  const [logo, setLogo] = React.useState(null);
  const [benefits, setBenefits] = React.useState(company.benefits || []);
  const [newBenefit, setNewBenefit] = React.useState('');
  const fileInputRef = React.useRef();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      name: company.name,
      industry: company.industry,
      size: company.size,
      about: company.about,
      location: company.location,
      website: company.website,
      email: company.email,
      phone: company.phone
    }
  });

  const { execute: updateCompany, loading } = useApiMutation(
    (data) => companiesAPI.updateCompany(company.id, data),
    {
      onSuccess: () => {
        toast({
          title: 'Company profile updated',
          status: 'success',
          duration: 3000,
          isClosable: true
        });
        onSave();
      },
      onError: (error) => {
        toast({
          title: 'Failed to update company profile',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true
        });
      }
    }
  );

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Logo image must be less than 5MB',
          status: 'error',
          duration: 3000,
          isClosable: true
        });
        return;
      }
      setLogo(file);
    }
  };

  const handleAddBenefit = () => {
    if (newBenefit.trim()) {
      setBenefits([...benefits, newBenefit.trim()]);
      setNewBenefit('');
    }
  };

  const handleRemoveBenefit = (index) => {
    setBenefits(benefits.filter((_, i) => i !== index));
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    
    if (logo) {
      formData.append('logo', logo);
    }

    Object.entries(data).forEach(([key, value]) => {
      if (value) formData.append(key, value);
    });

    formData.append('benefits', JSON.stringify(benefits));

    await updateCompany(formData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <VStack spacing={6} align="stretch">
        {/* Logo Upload */}
        <FormControl>
          <FormLabel>Company Logo</FormLabel>
          <HStack spacing={4}>
            <Box
              width="100px"
              height="100px"
              borderWidth={1}
              borderRadius="lg"
              overflow="hidden"
            >
              <Image
                src={logo ? URL.createObjectURL(logo) : company.logo}
                alt="Company logo"
                objectFit="contain"
                width="100%"
                height="100%"
                fallbackSrc="https://via.placeholder.com/100?text=Logo"
              />
            </Box>
            <Button
              leftIcon={<AddIcon />}
              onClick={() => fileInputRef.current?.click()}
            >
              Change Logo
            </Button>
          </HStack>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleLogoChange}
            accept="image/*"
            style={{ display: 'none' }}
          />
          <Text fontSize="sm" color="gray.500" mt={2}>
            Recommended: Square image, at least 200x200px, max 5MB
          </Text>
        </FormControl>

        {/* Basic Information */}
        <FormControl isInvalid={errors.name}>
          <FormLabel>Company Name *</FormLabel>
          <Input
            {...register('name', {
              required: 'Company name is required'
            })}
          />
          <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.industry}>
          <FormLabel>Industry *</FormLabel>
          <Select
            {...register('industry', {
              required: 'Industry is required'
            })}
          >
            {INDUSTRIES.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </Select>
          <FormErrorMessage>{errors.industry?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.size}>
          <FormLabel>Company Size *</FormLabel>
          <Select
            {...register('size', {
              required: 'Company size is required'
            })}
          >
            {COMPANY_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} employees
              </option>
            ))}
          </Select>
          <FormErrorMessage>{errors.size?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.about}>
          <FormLabel>About Company *</FormLabel>
          <Textarea
            {...register('about', {
              required: 'Company description is required',
              minLength: {
                value: 100,
                message: 'Description must be at least 100 characters'
              }
            })}
            rows={6}
          />
          <FormErrorMessage>{errors.about?.message}</FormErrorMessage>
        </FormControl>

        {/* Contact Information */}
        <FormControl isInvalid={errors.website}>
          <FormLabel>Website</FormLabel>
          <InputGroup>
            <InputLeftElement>
              <LinkIcon color="gray.500" />
            </InputLeftElement>
            <Input
              {...register('website', {
                pattern: {
                  value: /^https?:\/\/.+\..+$/,
                  message: 'Invalid website URL'
                }
              })}
            />
          </InputGroup>
          <FormErrorMessage>{errors.website?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.email}>
          <FormLabel>Email</FormLabel>
          <InputGroup>
            <InputLeftElement>
              <EmailIcon color="gray.500" />
            </InputLeftElement>
            <Input
              {...register('email', {
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address'
                }
              })}
            />
          </InputGroup>
          <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.phone}>
          <FormLabel>Phone</FormLabel>
          <InputGroup>
            <InputLeftElement>
              <PhoneIcon color="gray.500" />
            </InputLeftElement>
            <Input
              {...register('phone', {
                pattern: {
                  value: /^[0-9-+()]*$/,
                  message: 'Invalid phone number'
                }
              })}
            />
          </InputGroup>
          <FormErrorMessage>{errors.phone?.message}</FormErrorMessage>
        </FormControl>

        <FormControl isInvalid={errors.location}>
          <FormLabel>Location *</FormLabel>
          <Input
            {...register('location', {
              required: 'Location is required'
            })}
          />
          <FormErrorMessage>{errors.location?.message}</FormErrorMessage>
        </FormControl>

        {/* Benefits */}
        <FormControl>
          <FormLabel>Benefits & Perks</FormLabel>
          <HStack mb={2}>
            <Input
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              placeholder="Add a benefit or perk"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddBenefit();
                }
              }}
            />
            <IconButton
              icon={<AddIcon />}
              onClick={handleAddBenefit}
              isDisabled={!newBenefit.trim()}
            />
          </HStack>
          <Wrap spacing={2}>
            {benefits.map((benefit, index) => (
              <WrapItem key={index}>
                <Tag size="lg" colorScheme="blue" borderRadius="full">
                  <TagLabel>{benefit}</TagLabel>
                  <TagCloseButton onClick={() => handleRemoveBenefit(index)} />
                </Tag>
              </WrapItem>
            ))}
          </Wrap>
        </FormControl>

        {/* Form Actions */}
        <HStack spacing={4} justify="flex-end">
          <Button onClick={onCancel}>Cancel</Button>
          <Button
            type="submit"
            colorScheme="blue"
            isLoading={isSubmitting || loading}
            loadingText="Saving..."
          >
            Save Changes
          </Button>
        </HStack>
      </VStack>
    </form>
  );
};

export default CompanyEdit;