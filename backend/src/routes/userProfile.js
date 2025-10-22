import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  // Profile methods
  getProfile,
  updateProfile,
  deleteProfile,
  uploadProfilePhoto,
  // Education methods
  addEducation,
  updateEducation,
  deleteEducation,
  // Experience methods
  addExperience,
  updateExperience,
  deleteExperience,
  // Skills methods
  addSkill,
  updateSkill,
  deleteSkill,
  updateTopSkills,
  // Project methods
  addProject,
  updateProject,
  deleteProject
} from '../controllers/profileController.js';
import upload, { handleUploadError } from '../utils/fileUpload.js';

const router = express.Router();

// Profile routes
router.get('/me', protect, getProfile);
router.put('/me', protect, updateProfile);
router.delete('/me', protect, deleteProfile);
router.post('/photo', protect, upload.single('photo'), handleUploadError, uploadProfilePhoto);

// Education routes
router.post('/education', protect, addEducation);
router.put('/education/:id', protect, updateEducation);
router.delete('/education/:id', protect, deleteEducation);

// Experience routes
router.post('/experience', protect, addExperience);
router.put('/experience/:id', protect, updateExperience);
router.delete('/experience/:id', protect, deleteExperience);

// Skills routes
router.post('/skills', protect, addSkill);
router.put('/skills/:id', protect, updateSkill);
router.delete('/skills/:id', protect, deleteSkill);
router.put('/skills/top', protect, updateTopSkills);

// Project routes
router.post('/projects', protect, addProject);
router.put('/projects/:id', protect, updateProject);
router.delete('/projects/:id', protect, deleteProject);

export default router;