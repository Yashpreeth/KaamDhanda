import React from 'react';
import { Box, Container, Heading, Text, Button, Stack, VStack } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

const Home = () => {
  return (
    <Box as="section" pt={20} pb={32}>
      <Container maxW="container.xl">
        <VStack spacing={8} alignItems="center" textAlign="center">
          <Heading
            as="h1"
            size="2xl"
            fontWeight="bold"
            color="blue.800"
            textAlign="center"
          >
            Find Your Dream Job Today
          </Heading>
          <Text fontSize="xl" color="gray.600" maxW="2xl">
            Connect with top employers and discover opportunities that match your skills and aspirations.
          </Text>
          <Stack direction={{ base: 'column', md: 'row' }} spacing={4} pt={8}>
            <Button
              as={RouterLink}
              to="/jobs"
              size="lg"
              colorScheme="blue"
              px={8}
            >
              Search Jobs
            </Button>
            <Button
              as={RouterLink}
              to="/register"
              size="lg"
              variant="outline"
              colorScheme="blue"
              px={8}
            >
              Post a Job
            </Button>
          </Stack>
        </VStack>
      </Container>
    </Box>
  );
};

export default Home;