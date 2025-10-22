import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunks for company dashboard
export const fetchCompanyDashboardData = createAsyncThunk(
  'dashboard/fetchCompanyDashboard',
  async (companyId) => {
    const response = await axios.get(`/api/companies/${companyId}/dashboard`);
    return response.data;
  }
);

export const fetchCompanyStats = createAsyncThunk(
  'dashboard/fetchCompanyStats',
  async (companyId) => {
    const response = await axios.get(`/api/companies/${companyId}/stats`);
    return response.data;
  }
);

// Async thunks for candidate dashboard
export const fetchCandidateDashboardData = createAsyncThunk(
  'dashboard/fetchCandidateDashboard',
  async (candidateId) => {
    const response = await axios.get(`/api/candidates/${candidateId}/dashboard`);
    return response.data;
  }
);

export const fetchCandidateStats = createAsyncThunk(
  'dashboard/fetchCandidateStats',
  async (candidateId) => {
    const response = await axios.get(`/api/candidates/${candidateId}/stats`);
    return response.data;
  }
);

const initialState = {
  company: {
    statistics: {
      activeJobs: 0,
      totalApplications: 0,
      profileViews: 0,
      rating: 0,
      jobsGrowth: 0,
      applicationsGrowth: 0,
      viewsGrowth: 0,
    },
    recentApplications: [],
    activeJobs: [],
    analyticsData: {
      applications: [],
      interviews: [],
      hires: [],
    },
    loading: false,
    error: null,
  },
  candidate: {
    statistics: {
      totalApplications: 0,
      savedJobs: 0,
      profileViews: 0,
      profileCompletion: 0,
      applicationsGrowth: 0,
      viewsGrowth: 0,
    },
    applications: [],
    savedJobs: [],
    recommendedJobs: [],
    analyticsData: {
      applicationStatus: [],
      interviews: [],
      responses: [],
    },
    loading: false,
    error: null,
  },
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    resetDashboard: (state) => {
      return initialState;
    },
    updateCompanyStats: (state, action) => {
      state.company.statistics = {
        ...state.company.statistics,
        ...action.payload,
      };
    },
    updateCandidateStats: (state, action) => {
      state.candidate.statistics = {
        ...state.candidate.statistics,
        ...action.payload,
      };
    },
  },
  extraReducers: (builder) => {
    // Company dashboard reducers
    builder
      .addCase(fetchCompanyDashboardData.pending, (state) => {
        state.company.loading = true;
        state.company.error = null;
      })
      .addCase(fetchCompanyDashboardData.fulfilled, (state, action) => {
        state.company.loading = false;
        state.company.recentApplications = action.payload.recentApplications;
        state.company.activeJobs = action.payload.activeJobs;
        state.company.analyticsData = action.payload.analyticsData;
      })
      .addCase(fetchCompanyDashboardData.rejected, (state, action) => {
        state.company.loading = false;
        state.company.error = action.error.message;
      })
      .addCase(fetchCompanyStats.fulfilled, (state, action) => {
        state.company.statistics = action.payload;
      })

      // Candidate dashboard reducers
      .addCase(fetchCandidateDashboardData.pending, (state) => {
        state.candidate.loading = true;
        state.candidate.error = null;
      })
      .addCase(fetchCandidateDashboardData.fulfilled, (state, action) => {
        state.candidate.loading = false;
        state.candidate.applications = action.payload.applications;
        state.candidate.savedJobs = action.payload.savedJobs;
        state.candidate.recommendedJobs = action.payload.recommendedJobs;
        state.candidate.analyticsData = action.payload.analyticsData;
      })
      .addCase(fetchCandidateDashboardData.rejected, (state, action) => {
        state.candidate.loading = false;
        state.candidate.error = action.error.message;
      })
      .addCase(fetchCandidateStats.fulfilled, (state, action) => {
        state.candidate.statistics = action.payload;
      });
  },
});

export const { resetDashboard, updateCompanyStats, updateCandidateStats } = dashboardSlice.actions;

// Selectors
export const selectCompanyDashboard = (state) => state.dashboard.company;
export const selectCandidateDashboard = (state) => state.dashboard.candidate;
export const selectCompanyStats = (state) => state.dashboard.company.statistics;
export const selectCandidateStats = (state) => state.dashboard.candidate.statistics;
export const selectDashboardLoading = (state) => ({
  company: state.dashboard.company.loading,
  candidate: state.dashboard.candidate.loading,
});
export const selectDashboardError = (state) => ({
  company: state.dashboard.company.error,
  candidate: state.dashboard.candidate.error,
});

export default dashboardSlice.reducer;