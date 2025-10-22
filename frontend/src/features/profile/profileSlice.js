import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Get profile
export const getProfile = createAsyncThunk(
  'profile/getProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/api/profile/me');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Update profile
export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await axios.put('/api/profile/me', profileData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Add education
export const addEducation = createAsyncThunk(
  'profile/addEducation',
  async (educationData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/profile/education', educationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Update education
export const updateEducation = createAsyncThunk(
  'profile/updateEducation',
  async ({ id, educationData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/profile/education/${id}`, educationData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Delete education
export const deleteEducation = createAsyncThunk(
  'profile/deleteEducation',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/profile/education/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Add experience
export const addExperience = createAsyncThunk(
  'profile/addExperience',
  async (experienceData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/profile/experience', experienceData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Update experience
export const updateExperience = createAsyncThunk(
  'profile/updateExperience',
  async ({ id, experienceData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/profile/experience/${id}`, experienceData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Delete experience
export const deleteExperience = createAsyncThunk(
  'profile/deleteExperience',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/profile/experience/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Add skill
export const addSkill = createAsyncThunk(
  'profile/addSkill',
  async (skillData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/profile/skills', skillData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Update skill
export const updateSkill = createAsyncThunk(
  'profile/updateSkill',
  async ({ id, skillData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/profile/skills/${id}`, skillData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Delete skill
export const deleteSkill = createAsyncThunk(
  'profile/deleteSkill',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/profile/skills/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Update top skills
export const updateTopSkills = createAsyncThunk(
  'profile/updateTopSkills',
  async (skillIds, { rejectWithValue }) => {
    try {
      const response = await axios.put('/api/profile/skills/top', { skillIds });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Add project
export const addProject = createAsyncThunk(
  'profile/addProject',
  async (projectData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/profile/projects', projectData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Update project
export const updateProject = createAsyncThunk(
  'profile/updateProject',
  async ({ id, projectData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/api/profile/projects/${id}`, projectData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Delete project
export const deleteProject = createAsyncThunk(
  'profile/deleteProject',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`/api/profile/projects/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  }
);

const initialState = {
  profile: null,
  loading: false,
  error: null,
  success: false
};

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    resetProfileState: (state) => {
      state.error = null;
      state.success = false;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Profile
      .addCase(getProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.success = true;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Education cases
      .addCase(addEducation.fulfilled, (state, action) => {
        state.profile.education.push(action.payload);
        state.success = true;
      })
      .addCase(updateEducation.fulfilled, (state, action) => {
        const index = state.profile.education.findIndex(edu => edu.id === action.payload.id);
        if (index !== -1) {
          state.profile.education[index] = action.payload;
        }
        state.success = true;
      })
      .addCase(deleteEducation.fulfilled, (state, action) => {
        state.profile.education = state.profile.education.filter(edu => edu.id !== action.payload);
        state.success = true;
      })
      // Experience cases
      .addCase(addExperience.fulfilled, (state, action) => {
        state.profile.experience.push(action.payload);
        state.success = true;
      })
      .addCase(updateExperience.fulfilled, (state, action) => {
        const index = state.profile.experience.findIndex(exp => exp.id === action.payload.id);
        if (index !== -1) {
          state.profile.experience[index] = action.payload;
        }
        state.success = true;
      })
      .addCase(deleteExperience.fulfilled, (state, action) => {
        state.profile.experience = state.profile.experience.filter(exp => exp.id !== action.payload);
        state.success = true;
      })
      // Skills cases
      .addCase(addSkill.fulfilled, (state, action) => {
        state.profile.skills.push(action.payload);
        state.success = true;
      })
      .addCase(updateSkill.fulfilled, (state, action) => {
        const index = state.profile.skills.findIndex(skill => skill.id === action.payload.id);
        if (index !== -1) {
          state.profile.skills[index] = action.payload;
        }
        state.success = true;
      })
      .addCase(deleteSkill.fulfilled, (state, action) => {
        state.profile.skills = state.profile.skills.filter(skill => skill.id !== action.payload);
        state.success = true;
      })
      .addCase(updateTopSkills.fulfilled, (state, action) => {
        state.profile.skills = state.profile.skills.map(skill => {
          const topSkill = action.payload.find(ts => ts.id === skill.id);
          return topSkill ? { ...skill, ...topSkill } : { ...skill, isTopSkill: false, priority: null };
        });
        state.success = true;
      })
      // Project cases
      .addCase(addProject.fulfilled, (state, action) => {
        state.profile.projects.push(action.payload);
        state.success = true;
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const index = state.profile.projects.findIndex(project => project.id === action.payload.id);
        if (index !== -1) {
          state.profile.projects[index] = action.payload;
        }
        state.success = true;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.profile.projects = state.profile.projects.filter(project => project.id !== action.payload);
        state.success = true;
      });
  }
});

export const { resetProfileState } = profileSlice.actions;
export default profileSlice.reducer;