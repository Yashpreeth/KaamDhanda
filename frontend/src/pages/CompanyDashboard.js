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

const CompanyDashboard = () => {
  return (
    <Box py={8}>
      <Container maxW="container.xl">
        <VStack spacing={8} align="stretch">
          <Box>
            <Heading mb={4}>Company Dashboard</Heading>
            <Text color="gray.600">Manage your job postings and applications here.</Text>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            <Card>
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Active Jobs</Heading>
                  <Text fontSize="2xl" fontWeight="bold">5</Text>
                  <Button colorScheme="blue" size="sm">View All</Button>
                </VStack>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Total Applications</Heading>
                  <Text fontSize="2xl" fontWeight="bold">42</Text>
                  <Button colorScheme="blue" size="sm">View Applications</Button>
                </VStack>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <VStack align="stretch" spacing={4}>
                  <Heading size="md">Profile Views</Heading>
                  <Text fontSize="2xl" fontWeight="bold">156</Text>
                  <Button colorScheme="blue" size="sm">View Analytics</Button>
                </VStack>
              </CardBody>
            </Card>
          </SimpleGrid>

          <Box>
            <HStack justify="space-between" mb={4}>
              <Heading size="md">Recent Job Postings</Heading>
              <Button colorScheme="blue">Post New Job</Button>
            </HStack>
            <VStack spacing={4} align="stretch">
              <Card>
                <CardBody>
                  <HStack justify="space-between">
                    <VStack align="start" spacing={1}>
                      <Heading size="sm">Senior Software Engineer</Heading>
                      <Text color="gray.600">Posted 2 days ago • 12 applications</Text>
                    </VStack>
                    <Badge colorScheme="green">Active</Badge>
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

export default CompanyDashboard;