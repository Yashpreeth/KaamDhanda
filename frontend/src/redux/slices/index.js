import authReducer, { login, register, getProfile, updateProfile, clearError as clearAuthError } from './authSlice';
import companySettingsReducer, { updateCompanySettings, changeCompanyPassword, updateCompanySubscription } from './companySettingsSlice';
import candidateSettingsReducer, { updateCandidateSettings, changeCandidatePassword, updateJobPreferences } from './candidateSettingsSlice';
import candidateProfileReducer, { updateCandidateProfile, updateCandidatePhoto } from './candidateProfileSlice';
import companyProfileReducer, { updateCompanyProfile, updateCompanyLogo } from './companyProfileSlice';
import jobSearchReducer, { searchJobs, saveSearch, updateFilters, resetFilters, setPage } from './jobSearchSlice';
import jobDetailsReducer, { fetchJobDetails, fetchSimilarJobs, applyForJob, fetchApplications, clearError as clearJobError } from './jobDetailsSlice';

export {
  // Reducers
  authReducer,
  companySettingsReducer,
  candidateSettingsReducer,
  candidateProfileReducer,
  companyProfileReducer,
  jobSearchReducer,
  jobDetailsReducer,

  // Auth Actions
  login,
  register,
  getProfile,
  updateProfile,
  clearAuthError,

  // Company Settings Actions
  updateCompanySettings,
  changeCompanyPassword,
  updateCompanySubscription,

  // Candidate Settings Actions
  updateCandidateSettings,
  changeCandidatePassword,
  updateJobPreferences,

  // Candidate Profile Actions
  updateCandidateProfile,
  updateCandidatePhoto,

  // Company Profile Actions
  updateCompanyProfile,
  updateCompanyLogo,

  // Job Search Actions
  searchJobs,
  saveSearch,
  updateFilters,
  resetFilters,
  setPage,

  // Job Details Actions
  fetchJobDetails,
  fetchSimilarJobs,
  applyForJob,
  fetchApplications,
  clearJobError
};