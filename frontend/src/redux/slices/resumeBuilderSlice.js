import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

export const saveResume = createAsyncThunk(
  'resumeBuilder/saveResume',
  async (resumeData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/resumes', resumeData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to save resume');
    }
  }
);

export const loadResume = createAsyncThunk(
  'resumeBuilder/loadResume',
  async (resumeId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/resumes/${resumeId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load resume');
    }
  }
);

export const generateResumeFromProfile = createAsyncThunk(
  'resumeBuilder/generateFromProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/resumes/generate-from-profile');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate resume');
    }
  }
);

export const analyzeResume = createAsyncThunk(
  'resumeBuilder/analyzeResume',
  async (resumeData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/resumes/analyze', resumeData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to analyze resume');
    }
  }
);

const initialState = {
  currentResume: {
    basics: {
      name: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      summary: ''
    },
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: [],
    awards: [],
    languages: [],
    volunteer: [],
    publications: [],
    references: []
  },
  templates: [
    {
      id: 'professional',
      name: 'Professional',
      description: 'Clean and traditional design suitable for most industries'
    },
    {
      id: 'modern',
      name: 'Modern',
      description: 'Contemporary design with creative layout'
    },
    {
      id: 'technical',
      name: 'Technical',
      description: 'Focused on technical skills and projects'
    },
    {
      id: 'creative',
      name: 'Creative',
      description: 'Unique design for creative professionals'
    },
    {
      id: 'executive',
      name: 'Executive',
      description: 'Sophisticated design for senior positions'
    }
  ],
  selectedTemplate: 'professional',
  analysis: {
    score: 0,
    suggestions: [],
    keywordMatch: [],
    missingKeywords: [],
    improvementAreas: []
  },
  customSections: [],
  savedVersions: [],
  loading: false,
  error: null,
  currentStep: 0,
  steps: [
    'Basic Information',
    'Education',
    'Experience',
    'Skills',
    'Projects',
    'Additional Sections',
    'Finalize'
  ]
};

const resumeBuilderSlice = createSlice({
  name: 'resumeBuilder',
  initialState,
  reducers: {
    updateBasicInfo: (state, action) => {
      state.currentResume.basics = {
        ...state.currentResume.basics,
        ...action.payload
      };
    },
    addEducation: (state, action) => {
      state.currentResume.education.push(action.payload);
    },
    updateEducation: (state, action) => {
      const { index, data } = action.payload;
      state.currentResume.education[index] = data;
    },
    removeEducation: (state, action) => {
      state.currentResume.education = state.currentResume.education.filter(
        (_, index) => index !== action.payload
      );
    },
    addExperience: (state, action) => {
      state.currentResume.experience.push(action.payload);
    },
    updateExperience: (state, action) => {
      const { index, data } = action.payload;
      state.currentResume.experience[index] = data;
    },
    removeExperience: (state, action) => {
      state.currentResume.experience = state.currentResume.experience.filter(
        (_, index) => index !== action.payload
      );
    },
    updateSkills: (state, action) => {
      state.currentResume.skills = action.payload;
    },
    addProject: (state, action) => {
      state.currentResume.projects.push(action.payload);
    },
    updateProject: (state, action) => {
      const { index, data } = action.payload;
      state.currentResume.projects[index] = data;
    },
    removeProject: (state, action) => {
      state.currentResume.projects = state.currentResume.projects.filter(
        (_, index) => index !== action.payload
      );
    },
    selectTemplate: (state, action) => {
      state.selectedTemplate = action.payload;
    },
    addCustomSection: (state, action) => {
      state.customSections.push(action.payload);
    },
    updateCustomSection: (state, action) => {
      const { index, data } = action.payload;
      state.customSections[index] = data;
    },
    removeCustomSection: (state, action) => {
      state.customSections = state.customSections.filter(
        (_, index) => index !== action.payload
      );
    },
    setCurrentStep: (state, action) => {
      state.currentStep = action.payload;
    },
    saveVersion: (state) => {
      state.savedVersions.push({
        id: Date.now(),
        timestamp: new Date().toISOString(),
        resume: JSON.parse(JSON.stringify(state.currentResume))
      });
    },
    resetState: () => initialState
  },
  extraReducers: (builder) => {
    builder
      // Save resume
      .addCase(saveResume.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveResume.fulfilled, (state, action) => {
        state.loading = false;
        state.currentResume = action.payload;
      })
      .addCase(saveResume.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Load resume
      .addCase(loadResume.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadResume.fulfilled, (state, action) => {
        state.loading = false;
        state.currentResume = action.payload;
      })
      .addCase(loadResume.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Generate from profile
      .addCase(generateResumeFromProfile.fulfilled, (state, action) => {
        state.currentResume = {
          ...state.currentResume,
          ...action.payload
        };
      })

      // Analyze resume
      .addCase(analyzeResume.fulfilled, (state, action) => {
        state.analysis = action.payload;
      });
  }
});

export const {
  updateBasicInfo,
  addEducation,
  updateEducation,
  removeEducation,
  addExperience,
  updateExperience,
  removeExperience,
  updateSkills,
  addProject,
  updateProject,
  removeProject,
  selectTemplate,
  addCustomSection,
  updateCustomSection,
  removeCustomSection,
  setCurrentStep,
  saveVersion,
  resetState
} = resumeBuilderSlice.actions;

// Selectors
export const selectCurrentResume = (state) => state.resumeBuilder.currentResume;
export const selectTemplates = (state) => state.resumeBuilder.templates;
export const selectSelectedTemplate = (state) => state.resumeBuilder.selectedTemplate;
export const selectAnalysis = (state) => state.resumeBuilder.analysis;
export const selectCustomSections = (state) => state.resumeBuilder.customSections;
export const selectSavedVersions = (state) => state.resumeBuilder.savedVersions;
export const selectCurrentStep = (state) => state.resumeBuilder.currentStep;
export const selectSteps = (state) => state.resumeBuilder.steps;
export const selectLoading = (state) => state.resumeBuilder.loading;
export const selectError = (state) => state.resumeBuilder.error;

export default resumeBuilderSlice.reducer;