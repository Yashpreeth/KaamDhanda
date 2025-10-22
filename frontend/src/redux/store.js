import { configureStore } from '@reduxjs/toolkit';
import {
  authReducer,
  companySettingsReducer,
  candidateSettingsReducer,
  candidateProfileReducer,
  companyProfileReducer,
  jobSearchReducer,
  jobDetailsReducer
} from './slices';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    companySettings: companySettingsReducer,
    candidateSettings: candidateSettingsReducer,
    candidateProfile: candidateProfileReducer,
    companyProfile: companyProfileReducer,
    jobSearch: jobSearchReducer,
    jobDetails: jobDetailsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;