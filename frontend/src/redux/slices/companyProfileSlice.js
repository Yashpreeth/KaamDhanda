import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  profile: null,
  loading: false,
  error: null
};

export const updateCompanyProfile = createAsyncThunk(
  'companyProfile/update',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await axios.patch('/api/company/profile', profileData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

export const updateCompanyLogo = createAsyncThunk(
  'companyProfile/updateLogo',
  async (logoData, { rejectWithValue }) => {
    try {
      const response = await axios.patch('/api/company/logo', logoData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update logo');
    }
  }
);

const companyProfileSlice = createSlice({
  name: 'companyProfile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Update profile
      .addCase(updateCompanyProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCompanyProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(updateCompanyProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update logo
      .addCase(updateCompanyLogo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCompanyLogo.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = {
          ...state.profile,
          logo: action.payload.logo
        };
      })
      .addCase(updateCompanyLogo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default companyProfileSlice.reducer;