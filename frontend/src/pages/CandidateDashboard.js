import React from 'react';
import {
  Box,
  Container,
  Heading,
  Text,
  SimpleGrid,
  Card,
  CardBody,
  VStack,
  HStack,
  Button,
  Badge,
} from '@chakra-ui/react';

const CandidateDashboard = () => {
  return (
    <Box py={8}>
      <Container maxW="container.xl">
        <VStack spacing={8} align="stretch">
          <Box>
            <Heading mb={4}>Candidate Dashboard</Heading>
            <Text color="gray.600">Welcome back! Manage your job applications and profile here.</Text>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            <Card>
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Applications</Heading>
                  <Text fontSize="2xl" fontWeight="bold">12</Text>
                  <Button colorScheme="blue" size="sm">View All</Button>
                </VStack>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Saved Jobs</Heading>
                  <Text fontSize="2xl" fontWeight="bold">5</Text>
                  <Button colorScheme="blue" size="sm">View Saved</Button>
                </VStack>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Profile Views</Heading>
                  <Text fontSize="2xl" fontWeight="bold">28</Text>
                  <Button colorScheme="blue" size="sm">View Profile</Button>
                </VStack>
              </CardBody>
            </Card>
          </SimpleGrid>

          <Box>
            <Heading size="md" mb={4}>Recent Applications</Heading>
            <VStack spacing={4} align="stretch">
              {/* Sample application items */}
              <Card>
                <CardBody>
                  <HStack justify="space-between">
                    <VStack align="start" spacing={1}>
                      <Heading size="sm">Software Engineer</Heading>
                      <Text color="gray.600">Tech Company Inc.</Text>
                    </VStack>
                    <Badge colorScheme="green">Under Review</Badge>
                  </HStack>
                </CardBody>
              </Card>
            </VStack>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
};

export default CandidateDashboard;