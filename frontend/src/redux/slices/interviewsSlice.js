import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchInterviews = createAsyncThunk(
  'interviews/fetchInterviews',
  async ({ status, role }, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/interviews', {
        params: { status, role }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch interviews');
    }
  }
);

export const scheduleInterview = createAsyncThunk(
  'interviews/scheduleInterview',
  async ({ applicationId, interviewData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/api/interviews/${applicationId}`, interviewData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to schedule interview');
    }
  }
);

export const updateInterview = createAsyncThunk(
  'interviews/updateInterview',
  async ({ interviewId, updateData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/interviews/${interviewId}`, updateData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update interview');
    }
  }
);

export const cancelInterview = createAsyncThunk(
  'interviews/cancelInterview',
  async ({ interviewId, reason }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/api/interviews/${interviewId}/cancel`, { reason });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel interview');
    }
  }
);

export const respondToInterview = createAsyncThunk(
  'interviews/respondToInterview',
  async ({ interviewId, response }, { rejectWithValue }) => {
    try {
      const result = await axios.post(`/api/interviews/${interviewId}/respond`, { response });
      return result.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to respond to interview');
    }
  }
);

export const addInterviewFeedback = createAsyncThunk(
  'interviews/addFeedback',
  async ({ interviewId, feedback }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/api/interviews/${interviewId}/feedback`, feedback);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add feedback');
    }
  }
);

const initialState = {
  interviews: [],
  upcomingInterviews: [],
  pastInterviews: [],
  loading: false,
  error: null,
  statistics: {
    scheduled: 0,
    completed: 0,
    cancelled: 0,
    pending: 0
  },
  filters: {
    status: 'all',
    date: 'upcoming'
  }
};

const interviewsSlice = createSlice({
  name: 'interviews',
  initialState,
  reducers: {
    setFilter: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload
      };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch interviews
      .addCase(fetchInterviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInterviews.fulfilled, (state, action) => {
        state.loading = false;
        state.interviews = action.payload.interviews;
        state.statistics = action.payload.statistics;
        // Separate interviews into upcoming and past
        const now = new Date();
        state.upcomingInterviews = action.payload.interviews.filter(
          interview => new Date(interview.scheduledAt) > now
        );
        state.pastInterviews = action.payload.interviews.filter(
          interview => new Date(interview.scheduledAt) <= now
        );
      })
      .addCase(fetchInterviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Schedule interview
      .addCase(scheduleInterview.fulfilled, (state, action) => {
        state.interviews.unshift(action.payload);
        state.upcomingInterviews.unshift(action.payload);
        state.statistics.scheduled += 1;
        state.statistics.pending += 1;
      })

      // Update interview
      .addCase(updateInterview.fulfilled, (state, action) => {
        const index = state.interviews.findIndex(i => i.id === action.payload.id);
        if (index !== -1) {
          state.interviews[index] = action.payload;
        }
        // Update in upcoming/past arrays as well
        const upcomingIndex = state.upcomingInterviews.findIndex(i => i.id === action.payload.id);
        if (upcomingIndex !== -1) {
          state.upcomingInterviews[upcomingIndex] = action.payload;
        }
        const pastIndex = state.pastInterviews.findIndex(i => i.id === action.payload.id);
        if (pastIndex !== -1) {
          state.pastInterviews[pastIndex] = action.payload;
        }
      })

      // Cancel interview
      .addCase(cancelInterview.fulfilled, (state, action) => {
        const interview = state.interviews.find(i => i.id === action.payload.id);
        if (interview) {
          interview.status = 'cancelled';
          interview.cancellationReason = action.payload.reason;
        }
        state.statistics.cancelled += 1;
        state.statistics.pending -= 1;
      })

      // Respond to interview
      .addCase(respondToInterview.fulfilled, (state, action) => {
        const interview = state.interviews.find(i => i.id === action.payload.id);
        if (interview) {
          interview.candidateResponse = action.payload.response;
          interview.status = action.payload.status;
        }
      })

      // Add feedback
      .addCase(addInterviewFeedback.fulfilled, (state, action) => {
        const interview = state.interviews.find(i => i.id === action.payload.id);
        if (interview) {
          interview.feedback = action.payload.feedback;
          interview.status = 'completed';
          state.statistics.completed += 1;
          state.statistics.pending -= 1;
        }
      });
  }
});

export const { setFilter, resetFilters } = interviewsSlice.actions;

// Selectors
export const selectAllInterviews = (state) => state.interviews.interviews;
export const selectUpcomingInterviews = (state) => state.interviews.upcomingInterviews;
export const selectPastInterviews = (state) => state.interviews.pastInterviews;
export const selectInterviewStatistics = (state) => state.interviews.statistics;
export const selectInterviewFilters = (state) => state.interviews.filters;
export const selectInterviewLoading = (state) => state.interviews.loading;
export const selectInterviewError = (state) => state.interviews.error;

export default interviewsSlice.reducer;