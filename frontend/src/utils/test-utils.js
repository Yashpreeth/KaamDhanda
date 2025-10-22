import React from 'react';
import { render as rtlRender } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import { configureStore } from '@reduxjs/toolkit';
import { UserProvider } from '../contexts/UserContext';
import theme from '../theme';
import {
  authReducer,
  companySettingsReducer,
  candidateSettingsReducer,
  jobSearchReducer,
  jobDetailsReducer
} from '../redux/slices';

function render(
  ui,
  {
    preloadedState = {},
    store = configureStore({
      reducer: {
        auth: authReducer,
        companySettings: companySettingsReducer,
        candidateSettings: candidateSettingsReducer,
        jobSearch: jobSearchReducer,
        jobDetails: jobDetailsReducer
      },
      preloadedState
    }),
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <BrowserRouter>
          <ChakraProvider theme={theme}>
            <UserProvider>
              {children}
            </UserProvider>
          </ChakraProvider>
        </BrowserRouter>
      </Provider>
    );
  }
  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
}

// re-export everything
export * from '@testing-library/react';

// override render method
export { render };