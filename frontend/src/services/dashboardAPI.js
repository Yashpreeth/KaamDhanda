import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Company Dashboard API calls
export const companyDashboardAPI = {
  getDashboardData: async (companyId) => {
    try {
      const response = await axios.get(`${API_URL}/companies/${companyId}/dashboard`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch dashboard data');
    }
  },

  getStatistics: async (companyId) => {
    try {
      const response = await axios.get(`${API_URL}/companies/${companyId}/stats`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch statistics');
    }
  },

  getAnalytics: async (companyId, timeRange) => {
    try {
      const response = await axios.get(`${API_URL}/companies/${companyId}/analytics`, {
        params: { timeRange }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch analytics');
    }
  },

  getRecentApplications: async (companyId, limit = 10) => {
    try {
      const response = await axios.get(`${API_URL}/companies/${companyId}/applications/recent`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch recent applications');
    }
  },

  getActiveJobs: async (companyId) => {
    try {
      const response = await axios.get(`${API_URL}/companies/${companyId}/jobs/active`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch active jobs');
    }
  },
};

// Candidate Dashboard API calls
export const candidateDashboardAPI = {
  getDashboardData: async (candidateId) => {
    try {
      const response = await axios.get(`${API_URL}/candidates/${candidateId}/dashboard`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch dashboard data');
    }
  },

  getStatistics: async (candidateId) => {
    try {
      const response = await axios.get(`${API_URL}/candidates/${candidateId}/stats`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch statistics');
    }
  },

  getApplications: async (candidateId, status = 'all') => {
    try {
      const response = await axios.get(`${API_URL}/candidates/${candidateId}/applications`, {
        params: { status }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch applications');
    }
  },

  getSavedJobs: async (candidateId) => {
    try {
      const response = await axios.get(`${API_URL}/candidates/${candidateId}/saved-jobs`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch saved jobs');
    }
  },

  getRecommendedJobs: async (candidateId, limit = 5) => {
    try {
      const response = await axios.get(`${API_URL}/candidates/${candidateId}/recommended-jobs`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch recommended jobs');
    }
  },

  updateProfile: async (candidateId, profileData) => {
    try {
      const response = await axios.put(`${API_URL}/candidates/${candidateId}/profile`, profileData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update profile');
    }
  },

  uploadResume: async (candidateId, formData) => {
    try {
      const response = await axios.post(
        `${API_URL}/candidates/${candidateId}/resume`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to upload resume');
    }
  },
};

// Shared API calls
export const dashboardAPI = {
  getActivityTimeline: async (userId, userType, limit = 10) => {
    try {
      const response = await axios.get(`${API_URL}/${userType}s/${userId}/activities`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch activities');
    }
  },

  getNotifications: async (userId, userType, limit = 10) => {
    try {
      const response = await axios.get(`${API_URL}/${userType}s/${userId}/notifications`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch notifications');
    }
  },
};