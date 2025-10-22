import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  settings: {
    emailNotifications: {
      jobMatches: true,
      messages: true,
      applicationUpdates: true,
    },
    privacy: {
      visibleToEmployers: true,
      resumeVisibility: 'public',
      searchable: 'always',
    },
    security: {
      twoFactorEnabled: false,
    },
  },
  preferences: {
    jobType: 'full-time',
    remotePreference: 'any',
    openToRelocation: true,
  },
  loading: false,
  error: null,
};

export const updateCandidateSettings = createAsyncThunk(
  'candidateSettings/update',
  async ({ path, value }, { rejectWithValue }) => {
    try {
      const response = await axios.patch('/api/candidate/settings', {
        path,
        value,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update settings');
    }
  }
);

export const changeCandidatePassword = createAsyncThunk(
  'candidateSettings/changePassword',
  async ({ oldPassword, newPassword }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/candidate/change-password', {
        oldPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to change password');
    }
  }
);

export const updateJobPreferences = createAsyncThunk(
  'candidateSettings/updatePreferences',
  async (preferences, { rejectWithValue }) => {
    try {
      const response = await axios.patch('/api/candidate/preferences', preferences);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update preferences');
    }
  }
);

const candidateSettingsSlice = createSlice({
  name: 'candidateSettings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Update settings
      .addCase(updateCandidateSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCandidateSettings.fulfilled, (state, action) => {
        state.loading = false;
        const { path, value } = action.payload;
        // Update nested state using path string
        const pathArray = path.split('.');
        let current = state.settings;
        for (let i = 0; i < pathArray.length - 1; i++) {
          current = current[pathArray[i]];
        }
        current[pathArray[pathArray.length - 1]] = value;
      })
      .addCase(updateCandidateSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Change password
      .addCase(changeCandidatePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(changeCandidatePassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(changeCandidatePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update job preferences
      .addCase(updateJobPreferences.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateJobPreferences.fulfilled, (state, action) => {
        state.loading = false;
        state.preferences = action.payload;
      })
      .addCase(updateJobPreferences.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default candidateSettingsSlice.reducer;