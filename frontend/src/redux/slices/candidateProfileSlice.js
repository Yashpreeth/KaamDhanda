import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  profile: null,
  loading: false,
  error: null
};

export const updateCandidateProfile = createAsyncThunk(
  'candidateProfile/update',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await axios.patch('/api/candidate/profile', profileData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

export const updateCandidatePhoto = createAsyncThunk(
  'candidateProfile/updatePhoto',
  async (photoData, { rejectWithValue }) => {
    try {
      const response = await axios.patch('/api/candidate/photo', photoData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update photo');
    }
  }
);

const candidateProfileSlice = createSlice({
  name: 'candidateProfile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Update profile
      .addCase(updateCandidateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCandidateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(updateCandidateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update photo
      .addCase(updateCandidatePhoto.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCandidatePhoto.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = {
          ...state.profile,
          photo: action.payload.photo
        };
      })
      .addCase(updateCandidatePhoto.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export default candidateProfileSlice.reducer;