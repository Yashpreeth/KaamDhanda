import React from 'react';
import {
  Box,
  Container,
  VStack,
  HStack,
  Image,
  Text,
  Button,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  Badge,
  Skeleton,
  useToast,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Icon,
  Link
} from '@chakra-ui/react';
import {
  EditIcon,
  LinkIcon,
  PhoneIcon,
  EmailIcon,
  StarIcon
} from '@chakra-ui/icons';
import { useParams } from 'react-router-dom';
import { useQuery } from '../hooks/useApi';
import { companiesAPI } from '../services/api';
import CompanyJobs from './CompanyJobs';
import CompanyReviews from './CompanyReviews';
import CompanyPhotos from './CompanyPhotos';
import CompanyEdit from './CompanyEdit';

const CompanyProfile = () => {
  const { companyId } = useParams();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const {
    data: company,
    loading,
    error,
    refresh
  } = useQuery(() => companiesAPI.getCompanyProfile(companyId));

  const handleProfileUpdate = () => {
    onClose();
    refresh();
    toast({
      title: 'Company profile updated',
      status: 'success',
      duration: 3000,
      isClosable: true
    });
  };

  if (loading) {
    return (
      <Container maxW="container.xl" py={8}>
        <VStack spacing={8} align="stretch">
          <HStack spacing={8} align="start">
            <Skeleton height="150px" width="150px" />
            <VStack align="start" flex={1} spacing={4}>
              <Skeleton height="36px" width="300px" />
              <Skeleton height="24px" width="200px" />
              <Skeleton height="20px" width="150px" />
            </VStack>
          </HStack>
          <Skeleton height="200px" />
        </VStack>
      </Container>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" py={10}>
        <Text color="red.500">Error loading company profile: {error.message}</Text>
        <Button onClick={refresh} mt={4}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={8} align="stretch">
        {/* Company Header */}
        <HStack spacing={8} align="start">
          <Box
            width="150px"
            height="150px"
            borderWidth={1}
            borderRadius="lg"
            overflow="hidden"
          >
            <Image
              src={company.logo}
              alt={`${company.name} logo`}
              objectFit="contain"
              width="100%"
              height="100%"
              fallbackSrc="https://via.placeholder.com/150?text=Logo"
            />
          </Box>

          <VStack align="start" flex={1} spacing={4}>
            <HStack justify="space-between" width="full">
              <VStack align="start" spacing={2}>
                <Text fontSize="3xl" fontWeight="bold">
                  {company.name}
                </Text>
                <Text color="gray.600" fontSize="lg">
                  {company.industry}
                </Text>
              </VStack>

              {company.isAdmin && (
                <Button
                  leftIcon={<EditIcon />}
                  onClick={onOpen}
                >
                  Edit Profile
                </Button>
              )}
            </HStack>

            <HStack spacing={6}>
              <HStack>
                <Icon as={StarIcon} color="yellow.400" />
                <Text fontWeight="bold">{company.rating.toFixed(1)}</Text>
                <Text color="gray.600">
                  ({company.totalReviews} reviews)
                </Text>
              </HStack>

              <Badge colorScheme="blue">
                {company.size} employees
              </Badge>

              <Badge colorScheme="green">
                {company.activeJobs} active jobs
              </Badge>
            </HStack>

            <HStack spacing={6}>
              <Link href={company.website} isExternal>
                <HStack>
                  <LinkIcon />
                  <Text>Website</Text>
                </HStack>
              </Link>

              {company.phone && (
                <HStack>
                  <PhoneIcon />
                  <Text>{company.phone}</Text>
                </HStack>
              )}

              {company.email && (
                <HStack>
                  <EmailIcon />
                  <Text>{company.email}</Text>
                </HStack>
              )}
            </HStack>
          </VStack>
        </HStack>

        {/* Company Content */}
        <Tabs colorScheme="blue" isLazy>
          <TabList>
            <Tab>About</Tab>
            <Tab>Jobs ({company.activeJobs})</Tab>
            <Tab>Reviews ({company.totalReviews})</Tab>
            <Tab>Photos ({company.totalPhotos})</Tab>
          </TabList>

          <TabPanels>
            <TabPanel>
              <VStack align="stretch" spacing={6}>
                <Box>
                  <Text fontSize="lg" fontWeight="bold" mb={2}>
                    About {company.name}
                  </Text>
                  <Text whiteSpace="pre-wrap">{company.about}</Text>
                </Box>

                {company.benefits && (
                  <Box>
                    <Text fontSize="lg" fontWeight="bold" mb={2}>
                      Benefits & Perks
                    </Text>
                    <VStack align="start" spacing={2}>
                      {company.benefits.map((benefit, index) => (
                        <HStack key={index}>
                          <Box
                            width={2}
                            height={2}
                            borderRadius="full"
                            bg="blue.500"
                          />
                          <Text>{benefit}</Text>
                        </HStack>
                      ))}
                    </VStack>
                  </Box>
                )}

                <Box>
                  <Text fontSize="lg" fontWeight="bold" mb={2}>
                    Location
                  </Text>
                  <Text>{company.location}</Text>
                </Box>
              </VStack>
            </TabPanel>

            <TabPanel>
              <CompanyJobs companyId={companyId} />
            </TabPanel>

            <TabPanel>
              <CompanyReviews companyId={companyId} />
            </TabPanel>

            <TabPanel>
              <CompanyPhotos companyId={companyId} />
            </TabPanel>
          </TabPanels>
        </Tabs>

        {/* Edit Modal */}
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>Edit Company Profile</ModalHeader>
            <ModalCloseButton />
            <ModalBody pb={6}>
              <CompanyEdit
                company={company}
                onSave={handleProfileUpdate}
                onCancel={onClose}
              />
            </ModalBody>
          </ModalContent>
        </Modal>
      </VStack>
    </Container>
  );
};

export default CompanyProfile;