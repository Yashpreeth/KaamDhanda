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

const CandidateSettings = () => {
  return (
    <Box py={8}>
      <Container maxW="container.xl">
        <VStack spacing={8} align="stretch">
          <Heading>Candidate Settings</Heading>

          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8}>
            <Card>
              <CardBody>
                <VStack spacing={6} align="stretch">
                  <Heading size="md">Personal Information</Heading>
                  
                  <FormControl>
                    <FormLabel>Full Name</FormLabel>
                    <Input placeholder="Enter your full name" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Professional Title</FormLabel>
                    <Input placeholder="e.g. Software Engineer" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Email</FormLabel>
                    <Input type="email" placeholder="Enter your email" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Phone Number</FormLabel>
                    <Input placeholder="Enter your phone number" />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Location</FormLabel>
                    <Input placeholder="Enter your location" />
                  </FormControl>

                  <Button colorScheme="blue">Save Changes</Button>
                </VStack>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <VStack spacing={6} align="stretch">
                  <Heading size="md">Professional Details</Heading>

                  <FormControl>
                    <FormLabel>Skills</FormLabel>
                    <Textarea placeholder="Enter your skills (comma separated)" rows={3} />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Experience Summary</FormLabel>
                    <Textarea placeholder="Brief summary of your experience" rows={4} />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Education</FormLabel>
                    <Textarea placeholder="Your educational background" rows={3} />
                  </FormControl>

                  <FormControl>
                    <FormLabel>Resume/CV</FormLabel>
                    <Input type="file" pt={1} />
                  </FormControl>

                  <Button colorScheme="blue">Update Profile</Button>
                </VStack>
              </CardBody>
            </Card>
          </SimpleGrid>
        </VStack>
      </Container>
    </Box>
  );
};

export default CandidateSettings;