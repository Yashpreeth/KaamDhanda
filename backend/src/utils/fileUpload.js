import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      console.log('Upload request received:', {
        userId: req.user?.id,
        fieldname: file.fieldname,
        originalname: file.originalname,
        mimetype: file.mimetype
      });
      
      if (!req.user || !req.user.id) {
        throw new Error('User not authenticated');
      }
      
      const userId = req.user.id;
      const fileType = file.fieldname; // 'resume' or 'certificate'
      const uploadDir = path.join(process.cwd(), 'uploads', userId, fileType);
      
      console.log('Creating upload directory:', uploadDir);
      
      // Create directory if it doesn't exist
      fs.mkdirSync(uploadDir, { recursive: true, mode: 0o755 });
      
      // Verify directory was created
      if (!fs.existsSync(uploadDir)) {
        throw new Error('Failed to create upload directory');
      }
      
      // Verify directory is writable
      try {
        fs.accessSync(uploadDir, fs.constants.W_OK);
      } catch (error) {
        throw new Error('Upload directory is not writable');
      }
      
      cb(null, uploadDir);
    } catch (error) {
      console.error('Error in multer destination:', error);
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    try {
      const uniqueFileName = `${uuidv4()}${path.extname(file.originalname)}`;
      cb(null, uniqueFileName);
    } catch (error) {
      console.error('Error in multer filename:', error);
      cb(error);
    }
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  try {
    console.log('File filter checking:', {
      fieldname: file.fieldname,
      mimetype: file.mimetype,
      originalname: file.originalname
    });

    if (file.fieldname === 'resume') {
      // Allow PDF and DOCX for resumes
      if (file.mimetype === 'application/pdf' || 
          file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only PDF and DOCX files are allowed.'), false);
      }
    } else if (file.fieldname === 'certificate') {
      // Allow PDF, JPG, and PNG for certificates
      if (file.mimetype === 'application/pdf' || 
          file.mimetype === 'image/jpeg' || 
          file.mimetype === 'image/png') {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed.'), false);
      }
    } else {
      cb(new Error('Invalid field name'), false);
    }
  } catch (error) {
    console.error('Error in file filter:', error);
    cb(error, false);
  }
};

// Configure upload limits
const limits = {
  fileSize: process.env.MAX_FILE_SIZE || 10 * 1024 * 1024, // 10MB default
  files: 1, // One file per request
  fieldSize: 10 * 1024 * 1024 // 10MB field size limit
};

// Create multer instance with enhanced logging
const upload = multer({
  storage,
  fileFilter,
  limits,
  debug: true // Enable debug mode
});

// Error handler middleware with enhanced logging
export const handleUploadError = (err, req, res, next) => {
  console.error('File upload error details:', {
    error: err.message,
    stack: err.stack,
    code: err.code,
    name: err.name,
    type: err instanceof multer.MulterError ? 'MulterError' : 'OtherError'
  });

  // Check if headers have already been sent
  if (res.headersSent) {
    console.error('Headers already sent, cannot send error response');
    return next(err);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File size too large. Maximum size is 5MB.'
      });
    }
    return res.status(400).json({
      error: `Multer error: ${err.message}`,
      code: err.code,
      details: err.field || 'No field specified'
    });
  }
  
  if (err) {
    // Handle different types of errors with more detailed responses
    if (err.message.includes('User not authenticated')) {
      return res.status(401).json({
        error: 'Authentication required for file upload',
        details: 'Please provide valid authentication token'
      });
    }
    if (err.message.includes('Failed to create upload directory') || 
        err.message.includes('not writable')) {
      return res.status(500).json({
        error: 'Server storage error',
        details: err.message,
        path: req.file ? req.file.path : 'No file path'
      });
    }
    // Generic error with enhanced details
    return res.status(400).json({
      error: 'File upload failed',
      message: err.message,
      details: req.file ? {
        filename: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype
      } : 'No file details available'
    });
  }
  
  next();
};

export default upload;