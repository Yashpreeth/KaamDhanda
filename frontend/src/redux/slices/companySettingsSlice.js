import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { handleApiError } from '../../utils/errorHandler';

const initialState = {
  settings: {
    emailNotifications: {
      newApplications: true,
      messages: true,
      jobPerformance: true,
    },
    privacy: {
      publicProfile: true,
      profileVisibility: 'public',
    },
    security: {
      twoFactorEnabled: false,
    },
  },
  subscription: {
    plan: 'free',
    status: 'active',
    renewalDate: null,
  },
  loading: false,
  error: null,
};

export const updateCompanySettings = createAsyncThunk(
  'companySettings/update',
  async ({ path, value }, { rejectWithValue }) => {
    try {
      const response = await api.patch('/company/settings', {
        path,
        value,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update settings');
    }
  }
);

export const changeCompanyPassword = createAsyncThunk(
  'companySettings/changePassword',
  async ({ oldPassword, newPassword }, { rejectWithValue }) => {
    try {
      const response = await api.post('/company/change-password', {
        oldPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to change password');
    }
  }
);

export const updateCompanySubscription = createAsyncThunk(
  'companySettings/updateSubscription',
  async ({ action }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/company/subscription/${action}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update subscription');
    }
  }
);

const companySettingsSlice = createSlice({
  name: 'companySettings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Update settings
      .addCase(updateCompanySettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCompanySettings.fulfilled, (state, action) => {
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
      .addCase(updateCompanySettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Change password
      .addCase(changeCompanyPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(changeCompanyPassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(changeCompanyPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update subscription
      .addCase(updateCompanySubscription.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCompanySubscription.fulfilled, (state, action) => {
        state.loading = false;
        state.subscription = action.payload;
      })
      .addCase(updateCompanySubscription.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default companySettingsSlice.reducer;