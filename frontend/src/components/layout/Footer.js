import React from 'react';
import {
  Box,
  Container,
  Stack,
  SimpleGrid,
  Text,
  Link,
  useColorModeValue,
  Image,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

const ListHeader = ({ children }) => {
  return (
    <Text fontWeight={'500'} fontSize={'lg'} mb={2}>
      {children}
    </Text>
  );
};

const Footer = () => {
  return (
    <Box
      bg={useColorModeValue('gray.50', 'gray.900')}
      color={useColorModeValue('gray.700', 'gray.200')}
    >
      <Container as={Stack} maxW={'6xl'} py={10}>
        <SimpleGrid columns={{ base: 1, sm: 2, md: 4 }} spacing={8}>
          <Stack align={'flex-start'}>
            <ListHeader>Company</ListHeader>
            <Link as={RouterLink} to="/about">About Us</Link>
            <Link as={RouterLink} to="/contact">Contact Us</Link>
            <Link as={RouterLink} to="/careers">Careers</Link>
            <Link as={RouterLink} to="/press">Press</Link>
          </Stack>

          <Stack align={'flex-start'}>
            <ListHeader>For Job Seekers</ListHeader>
            <Link as={RouterLink} to="/jobs">Browse Jobs</Link>
            <Link as={RouterLink} to="/companies">Browse Companies</Link>
            <Link as={RouterLink} to="/resume-builder">Resume Builder</Link>
            <Link as={RouterLink} to="/career-advice">Career Advice</Link>
          </Stack>

          <Stack align={'flex-start'}>
            <ListHeader>For Employers</ListHeader>
            <Link as={RouterLink} to="/post-job">Post a Job</Link>
            <Link as={RouterLink} to="/pricing">Pricing</Link>
            <Link as={RouterLink} to="/employer-resources">Resources</Link>
            <Link as={RouterLink} to="/employer-blog">Blog</Link>
          </Stack>

          <Stack align={'flex-start'}>
            <ListHeader>Legal</ListHeader>
            <Link as={RouterLink} to="/privacy">Privacy Policy</Link>
            <Link as={RouterLink} to="/terms">Terms of Service</Link>
            <Link as={RouterLink} to="/cookies">Cookie Policy</Link>
            <Link as={RouterLink} to="/accessibility">Accessibility</Link>
          </Stack>
        </SimpleGrid>
      </Container>

      <Box
        borderTopWidth={1}
        borderStyle={'solid'}
        borderColor={useColorModeValue('gray.200', 'gray.700')}>
        <Container
          as={Stack}
          maxW={'6xl'}
          py={4}
          direction={{ base: 'column', md: 'row' }}
          spacing={4}
          justify={{ md: 'space-between' }}
          align={{ md: 'center' }}>
          <Stack direction={'row'} spacing={6}>
            <Image h="40px" src="/logo.png" alt="KaamDhanda" />
          </Stack>
          <Text>© 2025 KaamDhanda. All rights reserved</Text>
        </Container>
      </Box>
    </Box>
  );
};

export default Footer;