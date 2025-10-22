import React from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Button,
  Card,
  CardBody,
  SimpleGrid,
} from '@chakra-ui/react';

const CompanySettings = () => {
  return (
    <Box py={8}>
      <Container maxW="container.xl">
        <VStack spacing={8} align="stretch">
          <Heading>Company Settings</Heading>

          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8}>
            <Card>
              <CardBody>
                <VStack spacing={6} align="stretch">
                  <Heading size="md">Company Profile</Heading>
                  
                  <FormControl>
                    <FormLabel>Company Name</FormLabel>
                    <Input placeholder="Enter company name" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Website</FormLabel>
                    <Input placeholder="Enter company website" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Industry</FormLabel>
                    <Input placeholder="Enter industry" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Company Size</FormLabel>
                    <Input placeholder="Enter company size" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>About Company</FormLabel>
                    <Textarea placeholder="Enter company description" rows={5} />
                  </FormControl>

                  <Button colorScheme="blue">Save Changes</Button>
                </VStack>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <VStack spacing={6} align="stretch">
                  <Heading size="md">Contact Information</Heading>

                  <FormControl>
                    <FormLabel>Contact Email</FormLabel>
                    <Input type="email" placeholder="Enter contact email" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Phone Number</FormLabel>
                    <Input placeholder="Enter phone number" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Location</FormLabel>
                    <Input placeholder="Enter company location" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Address</FormLabel>
                    <Textarea placeholder="Enter company address" rows={3} />
                  </FormControl>

                  <Button colorScheme="blue">Update Contact Info</Button>
                </VStack>
              </CardBody>
            </Card>
          </SimpleGrid>
        </VStack>
      </Container>
    </Box>
  );
};

export default CompanySettings;