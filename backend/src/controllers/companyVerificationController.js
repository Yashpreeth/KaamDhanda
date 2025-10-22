import { Company } from '../models/index.js';

// @desc    Request company verification
// @route   POST /api/companies/:id/verify
// @access  Private (Company owner only)
export const requestVerification = async (req, res) => {
  try {
    const company = await Company.findOne({
      where: {
        id: req.params.id,
        employerId: req.user.id
      }
    });

    if (!company) {
      return res.status(404).json({
        error: 'Company not found or unauthorized'
      });
    }

    if (company.verificationStatus !== 'pending') {
      return res.status(400).json({
        error: 'Company verification has already been processed'
      });
    }

    // Store verification documents
    const verificationData = {
      documents: req.body.documents || [],
      registrationNumber: req.body.registrationNumber,
      taxId: req.body.taxId,
      verificationNotes: req.body.notes,
      requestDate: new Date()
    };

    await company.update({
      metaData: {
        ...company.metaData,
        verificationData
      }
    });

    res.json({
      message: 'Verification request submitted successfully',
      status: company.verificationStatus
    });
  } catch (error) {
    console.error('Error requesting verification:', error);
    res.status(500).json({
      error: 'Error submitting verification request'
    });
  }
};

// @desc    Process company verification (Admin only)
// @route   PUT /api/companies/:id/verify
// @access  Private (Admin only)
export const processVerification = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Only administrators can process verifications'
      });
    }

    const company = await Company.findByPk(req.params.id);
    if (!company) {
      return res.status(404).json({
        error: 'Company not found'
      });
    }

    const { status, notes } = req.body;
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({
        error: 'Invalid verification status'
      });
    }

    await company.update({
      verificationStatus: status,
      metaData: {
        ...company.metaData,
        verificationNotes: notes,
        verificationDate: new Date(),
        verifiedBy: req.user.id
      }
    });

    res.json({
      message: `Company verification ${status}`,
      status: company.verificationStatus
    });
  } catch (error) {
    console.error('Error processing verification:', error);
    res.status(500).json({
      error: 'Error processing verification request'
    });
  }
};

// @desc    Get company verification status
// @route   GET /api/companies/:id/verification
// @access  Private (Company owner or Admin)
export const getVerificationStatus = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) {
      return res.status(404).json({
        error: 'Company not found'
      });
    }

    // Only allow company owner or admin to view verification details
    if (req.user.role !== 'admin' && company.employerId !== req.user.id) {
      return res.status(403).json({
        error: 'Unauthorized to view verification details'
      });
    }

    const verificationData = {
      status: company.verificationStatus,
      requestDate: company.metaData?.verificationData?.requestDate,
      verificationDate: company.metaData?.verificationDate,
      notes: company.metaData?.verificationNotes
    };

    res.json(verificationData);
  } catch (error) {
    console.error('Error fetching verification status:', error);
    res.status(500).json({
      error: 'Error fetching verification status'
    });
  }
};