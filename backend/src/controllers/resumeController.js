import Resume from '../models/Resume.js';
import { parse as parseResume } from '../utils/resumeParser.js';
import fs from 'fs/promises';
import path from 'path';

// @desc    Upload new resume
// @route   POST /api/profile/resume
// @access  Private
export const uploadResume = async (req, res) => {
  try {
    // Enhanced request logging
    console.log('Resume upload request details:', {
      user: req.user?.id,
      headers: req.headers,
      contentType: req.get('content-type'),
      contentLength: req.get('content-length'),
      file: req.file ? {
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      } : 'No file data',
      body: req.body
    });
    
    if (!req.file) {
      console.error('No file received in request');
      return res.status(400).json({
        error: 'Please upload a resume file',
        details: 'Request must include a file in the resume field'
      });
    }
    
    // Validate file size with enhanced error handling
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (req.file.size > maxSize) {
      console.error('File size exceeds limit:', {
        size: req.file.size,
        maxSize,
        filename: req.file.originalname
      });
      
      // Delete the uploaded file
      try {
        await fs.unlink(req.file.path);
        console.log('Successfully deleted oversized file:', req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting oversized file:', unlinkError);
      }
      
      return res.status(400).json({
        error: 'File size too large. Maximum size is 5MB.',
        details: {
          providedSize: req.file.size,
          maxSize,
          difference: req.file.size - maxSize
        }
      });
    }

    const { version = 'v1' } = req.body;
    const fileUrl = `/uploads/${req.user.id}/resume/${req.file.filename}`;
    
    // Parse resume if it's a PDF
    let parsedData = null;
    if (req.file.mimetype === 'application/pdf') {
      parsedData = await parseResume(req.file.path);
    }

    // Get current resume count
    const resumeCount = await Resume.count({ where: { userId: req.user.id } });

    // Create resume record
    const resume = await Resume.create({
      userId: req.user.id,
      fileName: req.file.originalname,
      fileUrl,
      fileSize: req.file.size,
      version,
      isPrimary: resumeCount === 0, // First resume is primary
      parsedData
    });

    res.status(201).json(resume);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error uploading resume'
    });
  }
};

// @desc    Get all user resumes
// @route   GET /api/profile/resume
// @access  Private
export const getResumes = async (req, res) => {
  try {
    const resumes = await Resume.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });

    res.json(resumes);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error fetching resumes'
    });
  }
};

// @desc    Set primary resume
// @route   PATCH /api/profile/resume/:id/primary
// @access  Private
export const setPrimaryResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!resume) {
      return res.status(404).json({
        error: 'Resume not found'
      });
    }

    // Reset all resumes to non-primary
    await Resume.update(
      { isPrimary: false },
      { where: { userId: req.user.id } }
    );

    // Set selected resume as primary
    resume.isPrimary = true;
    await resume.save();

    res.json(resume);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error setting primary resume'
    });
  }
};

// @desc    Delete resume
// @route   DELETE /api/profile/resume/:id
// @access  Private
export const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!resume) {
      return res.status(404).json({
        error: 'Resume not found'
      });
    }

    // Delete file from storage
    const filePath = path.join(process.cwd(), resume.fileUrl);
    await fs.unlink(filePath);

    // Delete record from database
    await resume.destroy();

    // If deleted resume was primary, set the most recent resume as primary
    if (resume.isPrimary) {
      const latestResume = await Resume.findOne({
        where: { userId: req.user.id },
        order: [['createdAt', 'DESC']]
      });

      if (latestResume) {
        latestResume.isPrimary = true;
        await latestResume.save();
      }
    }

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error deleting resume'
    });
  }
};

// @desc    Download resume
// @route   GET /api/profile/resume/:id/download
// @access  Private
export const downloadResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!resume) {
      return res.status(404).json({
        error: 'Resume not found'
      });
    }

    const filePath = path.join(process.cwd(), resume.fileUrl);
    res.download(filePath, resume.fileName);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: 'Error downloading resume'
    });
  }
};