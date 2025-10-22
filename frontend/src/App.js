import React, { useEffect, useState } from 'react';
import { Box, Container } from '@chakra-ui/react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AppRoutes from './routes/AppRoutes';
import ErrorBoundary from './components/common/ErrorBoundary';
import { UserProvider } from './contexts/UserContext';
import DebugDisplay from './components/common/DebugDisplay';

function App() {
  const [error, setError] = useState(null);

  useEffect(() => {
    window.onerror = (message, source, lineno, colno, err) => {
      setError(err ? err.stack : message);
      return false;
    };
    window.onunhandledrejection = (event) => {
      setError(event.reason ? event.reason.stack : event.reason);
    };
    return () => {
      window.onerror = null;
      window.onunhandledrejection = null;
    };
  }, []);

  if (error) {
    return (
      <div style={{ color: 'red', padding: 24, fontFamily: 'monospace' }}>
        <h2>Runtime Error:</h2>
        <pre>{error}</pre>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <UserProvider>
        <Box minH="100vh" display="flex" flexDirection="column">
          <Navbar />
          <Box flex="1" as="main" py={8}>
            <Container maxW="container.xl">
              <AppRoutes />
            </Container>
          </Box>
          <Footer />
        </Box>
      </UserProvider>
    </ErrorBoundary>
  );
}

export default App;