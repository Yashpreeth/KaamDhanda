import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  filters: {
    keyword: '',
    location: '',
    jobType: [],
    experienceLevel: [],
    educationLevel: [],
    skills: [],
    salaryRange: [0, 100],
    industry: [],
    companySize: [],
    postedDate: 'any', // any, past24h, pastWeek, pastMonth
    workplaceType: [], // remote, onsite, hybrid
    employmentType: [], // fulltime, parttime, contract, internship
    benefits: [], // health, dental, vision, 401k, etc.
    jobFunction: [], // engineering, sales, marketing, etc.
    requiredLanguages: [],
    visaSponsorship: false,
    isUrgent: false,
    sortBy: 'relevance', // relevance, date, salary
    companiesFollowed: false,
    excludeCompanies: [],
    includeCompanies: [],
  },
  savedSearches: [],
  recentSearches: [],
  popularSearches: [],
  suggestedFilters: {
    skills: [],
    companies: [],
    locations: [],
    industries: [],
  },
  loading: false,
  error: null
};

export const fetchSuggestedFilters = createAsyncThunk(
  'advancedSearch/fetchSuggestions',
  async (query, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/search/suggestions?q=${query}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch suggestions');
    }
  }
);

export const saveSearch = createAsyncThunk(
  'advancedSearch/saveSearch',
  async (searchData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/search/save', searchData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save search');
    }
  }
);

export const fetchSavedSearches = createAsyncThunk(
  'advancedSearch/fetchSavedSearches',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/search/saved');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch saved searches');
    }
  }
);

export const deleteSavedSearch = createAsyncThunk(
  'advancedSearch/deleteSavedSearch',
  async (searchId, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/search/saved/${searchId}`);
      return searchId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete saved search');
    }
  }
);

const advancedSearchSlice = createSlice({
  name: 'advancedSearch',
  initialState,
  reducers: {
    updateFilters: (state, action) => {
      state.filters = {
        ...state.filters,
        ...action.payload
      };
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
    },
    addRecentSearch: (state, action) => {
      const search = action.payload;
      state.recentSearches = [
        search,
        ...state.recentSearches.filter(s => s.id !== search.id).slice(0, 9)
      ];
    },
    clearRecentSearches: (state) => {
      state.recentSearches = [];
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch suggestions
      .addCase(fetchSuggestedFilters.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSuggestedFilters.fulfilled, (state, action) => {
        state.loading = false;
        state.suggestedFilters = action.payload;
      })
      .addCase(fetchSuggestedFilters.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Save search
      .addCase(saveSearch.fulfilled, (state, action) => {
        state.savedSearches.unshift(action.payload);
      })

      // Fetch saved searches
      .addCase(fetchSavedSearches.fulfilled, (state, action) => {
        state.savedSearches = action.payload;
      })

      // Delete saved search
      .addCase(deleteSavedSearch.fulfilled, (state, action) => {
        state.savedSearches = state.savedSearches.filter(
          search => search.id !== action.payload
        );
      });
  }
});

export const {
  updateFilters,
  resetFilters,
  addRecentSearch,
  clearRecentSearches
} = advancedSearchSlice.actions;

// Selectors
export const selectFilters = state => state.advancedSearch.filters;
export const selectSavedSearches = state => state.advancedSearch.savedSearches;
export const selectRecentSearches = state => state.advancedSearch.recentSearches;
export const selectSuggestedFilters = state => state.advancedSearch.suggestedFilters;
export const selectLoading = state => state.advancedSearch.loading;
export const selectError = state => state.advancedSearch.error;

export default advancedSearchSlice.reducer;