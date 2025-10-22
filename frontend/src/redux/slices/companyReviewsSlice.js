import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Async thunks for company reviews
export const fetchCompanyReviews = createAsyncThunk(
  'companyReviews/fetchReviews',
  async ({ companyId, page = 1, filter = 'recent' }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/companies/${companyId}/reviews`, {
        params: { page, filter }
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reviews');
    }
  }
);

export const submitReview = createAsyncThunk(
  'companyReviews/submitReview',
  async ({ companyId, reviewData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(`/api/companies/${companyId}/reviews`, reviewData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit review');
    }
  }
);

export const updateReview = createAsyncThunk(
  'companyReviews/updateReview',
  async ({ companyId, reviewId, reviewData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `/api/companies/${companyId}/reviews/${reviewId}`,
        reviewData
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update review');
    }
  }
);

export const deleteReview = createAsyncThunk(
  'companyReviews/deleteReview',
  async ({ companyId, reviewId }, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/companies/${companyId}/reviews/${reviewId}`);
      return { reviewId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete review');
    }
  }
);

export const voteReview = createAsyncThunk(
  'companyReviews/voteReview',
  async ({ companyId, reviewId, voteType }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `/api/companies/${companyId}/reviews/${reviewId}/vote`,
        { type: voteType }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to vote on review');
    }
  }
);

const initialState = {
  reviews: [],
  statistics: {
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0
    },
    categoryRatings: {
      workLifeBalance: 0,
      compensation: 0,
      jobSecurity: 0,
      management: 0,
      culture: 0
    }
  },
  userReview: null,
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  filter: 'recent'
};

const companyReviewsSlice = createSlice({
  name: 'companyReviews',
  initialState,
  reducers: {
    setFilter: (state, action) => {
      state.filter = action.payload;
    },
    resetState: () => initialState
  },
  extraReducers: (builder) => {
    builder
      // Fetch reviews
      .addCase(fetchCompanyReviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompanyReviews.fulfilled, (state, action) => {
        state.loading = false;
        state.reviews = action.payload.reviews;
        state.statistics = action.payload.statistics;
        state.currentPage = action.payload.currentPage;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchCompanyReviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Submit review
      .addCase(submitReview.fulfilled, (state, action) => {
        state.reviews.unshift(action.payload);
        state.userReview = action.payload;
        state.statistics = {
          ...state.statistics,
          totalReviews: state.statistics.totalReviews + 1
        };
      })

      // Update review
      .addCase(updateReview.fulfilled, (state, action) => {
        const index = state.reviews.findIndex(r => r.id === action.payload.id);
        if (index !== -1) {
          state.reviews[index] = action.payload;
          if (state.userReview?.id === action.payload.id) {
            state.userReview = action.payload;
          }
        }
      })

      // Delete review
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.reviews = state.reviews.filter(r => r.id !== action.payload.reviewId);
        if (state.userReview?.id === action.payload.reviewId) {
          state.userReview = null;
        }
        state.statistics.totalReviews -= 1;
      })

      // Vote on review
      .addCase(voteReview.fulfilled, (state, action) => {
        const { reviewId, votes } = action.payload;
        const review = state.reviews.find(r => r.id === reviewId);
        if (review) {
          review.votes = votes;
        }
      });
  }
});

export const { setFilter, resetState } = companyReviewsSlice.actions;

// Selectors
export const selectReviews = (state) => state.companyReviews.reviews;
export const selectStatistics = (state) => state.companyReviews.statistics;
export const selectUserReview = (state) => state.companyReviews.userReview;
export const selectLoading = (state) => state.companyReviews.loading;
export const selectError = (state) => state.companyReviews.error;
export const selectPagination = (state) => ({
  currentPage: state.companyReviews.currentPage,
  totalPages: state.companyReviews.totalPages
});
export const selectFilter = (state) => state.companyReviews.filter;

export default companyReviewsSlice.reducer;