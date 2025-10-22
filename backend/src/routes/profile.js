import express from 'express';
import { protect } from '../middleware/auth.js';
import upload, { handleUploadError } from '../utils/fileUpload.js';
import {
  uploadResume,
  getResumes,
  setPrimaryResume,
  deleteResume,
  downloadResume
} from '../controllers/resumeController.js';

const router = express.Router();

// Resume routes
router.post('/resume', protect, upload.single('resume'), handleUploadError, uploadResume);
router.get('/resume', protect, getResumes);
router.patch('/resume/:id/primary', protect, setPrimaryResume);
router.delete('/resume/:id', protect, deleteResume);
router.get('/resume/:id/download', protect, downloadResume);

export default router;