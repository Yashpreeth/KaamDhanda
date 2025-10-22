import React from 'react';
import { Box, Container, Heading, Text } from '@chakra-ui/react';

const Dashboard = () => {
  return (
    <Box py={8}>
      <Container maxW="container.xl">
        <Heading mb={4}>Dashboard</Heading>
        <Text>Welcome to your dashboard!</Text>
      </Container>
    </Box>
  );
};

export default Dashboard;