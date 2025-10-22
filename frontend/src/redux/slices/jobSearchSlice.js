import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jobsAPI } from '../../services/api';
import { handleApiError } from '../../utils/errorHandler';

const initialState = {
  filters: {
    keyword: '',
    location: '',
    jobType: [],
    experienceLevel: [],
    salaryRange: {
      min: null,
      max: null,
    },
    remote: false,
    skills: [],
    sortBy: 'relevance',
  },
  results: {
    jobs: [],
    totalCount: 0,
    currentPage: 1,
    totalPages: 1,
  },
  savedSearches: [],
  loading: false,
  error: null,
};

export const searchJobs = createAsyncThunk(
  'jobSearch/search',
  async ({ filters, page = 1 }, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.list({
        ...filters,
        page,
        limit: 10,
      });
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to search jobs');
    }
  }
);

export const saveSearch = createAsyncThunk(
  'jobSearch/saveSearch',
  async (searchCriteria, { rejectWithValue }) => {
    try {
      const response = await jobsAPI.saveSearch(searchCriteria);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save search');
    }
  }
);

const jobSearchSlice = createSlice({
  name: 'jobSearch',
  initialState,
  reducers: {
    updateFilters: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload,
      };
      state.results.currentPage = 1; // Reset to first page when filters change
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    setPage: (state, action) => {
      state.results.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchJobs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.results = {
          jobs: action.payload.jobs,
          totalCount: action.payload.totalCount,
          currentPage: action.payload.currentPage,
          totalPages: action.payload.totalPages,
        };
      })
      .addCase(searchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(saveSearch.fulfilled, (state, action) => {
        state.savedSearches.push(action.payload);
      });
  },
});

export const { updateFilters, resetFilters, setPage } = jobSearchSlice.actions;
export default jobSearchSlice.reducer;