import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jobsAPI } from '../../services/api';
import { handleApiError } from '../../utils/errorHandler';
import axios from 'axios';

const initialState = {
  currentJob: null,
  loading: false,
  error: null,
  similarJobs: [],
  applications: [], // Track job applications
  savedJobs: [], // Track saved jobs
};

export const fetchJobDetails = createAsyncThunk(
  'jobDetails/fetch',
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/jobs/${jobId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch job details');
    }
  }
);

export const applyForJob = createAsyncThunk(
  'jobDetails/apply',
  async ({ jobId, applicationData }, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.apply(jobId, applicationData);
      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const toggleSaveJob = createAsyncThunk(
  'jobDetails/toggleSave',
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/api/jobs/${jobId}/save`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save job');
    }
  }
);

export const fetchApplications = createAsyncThunk(
  'jobDetails/fetchApplications',
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.getApplications(jobId);
      return response;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

export const clearError = () => ({
  type: 'jobDetails/clearError',
  payload: null
});

export const fetchSimilarJobs = createAsyncThunk(
  'jobDetails/fetchSimilar',
  async (jobId, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.list({ similarTo: jobId, limit: 5 });
      return response.jobs;
    } catch (error) {
      return rejectWithValue(handleApiError(error));
    }
  }
);

const jobDetailsSlice = createSlice({
  name: 'jobDetails',
  initialState,
  reducers: {
    clearCurrentJob: (state) => {
      state.currentJob = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch job details
      .addCase(fetchJobDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJobDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.currentJob = action.payload;
        state.error = null;
      })
      .addCase(fetchJobDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Apply for job
      .addCase(applyForJob.fulfilled, (state, action) => {
        state.applications.push(action.payload);
      })

      // Toggle save job
      .addCase(toggleSaveJob.fulfilled, (state, action) => {
        const jobId = action.payload.jobId;
        const isJobSaved = state.savedJobs.includes(jobId);
        if (isJobSaved) {
          state.savedJobs = state.savedJobs.filter(id => id !== jobId);
        } else {
          state.savedJobs.push(jobId);
        }
      })

      // Fetch similar jobs
      .addCase(fetchSimilarJobs.fulfilled, (state, action) => {
        state.similarJobs = action.payload;
      });
  },
});

export const { clearCurrentJob } = jobDetailsSlice.actions;
export default jobDetailsSlice.reducer;