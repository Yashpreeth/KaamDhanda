export const emailTemplates = {
  companyVerified: (companyName) => ({
    subject: `${companyName} - Company Verification Approved`,
    html: `
      <h2>Company Verification Approved</h2>
      <p>Congratulations! Your company ${companyName} has been verified by our admin team.</p>
      <p>You can now post jobs and receive company reviews with a verified status badge.</p>
    `
  }),

  companyRejected: (companyName, notes) => ({
    subject: `${companyName} - Company Verification Update`,
    html: `
      <h2>Company Verification Update</h2>
      <p>Your company ${companyName} verification request requires additional information.</p>
      <p><strong>Admin Notes:</strong></p>
      <p>${notes || 'No specific notes provided.'}</p>
      <p>Please update your company information and submit for verification again.</p>
    `
  }),

  jobApproved: (jobTitle, companyName) => ({
    subject: `Job Posting Approved - ${jobTitle}`,
    html: `
      <h2>Job Posting Approved</h2>
      <p>Your job posting "${jobTitle}" for ${companyName} has been approved.</p>
      <p>The job is now live and visible to all job seekers.</p>
    `
  }),

  jobRejected: (jobTitle, companyName, notes) => ({
    subject: `Job Posting Update - ${jobTitle}`,
    html: `
      <h2>Job Posting Update Required</h2>
      <p>Your job posting "${jobTitle}" for ${companyName} needs revision.</p>
      <p><strong>Admin Notes:</strong></p>
      <p>${notes || 'No specific notes provided.'}</p>
      <p>Please update the job posting and submit it again for review.</p>
    `
  }),

  reviewApproved: (companyName) => ({
    subject: `Review Approved - ${companyName}`,
    html: `
      <h2>Review Approved</h2>
      <p>Your review for ${companyName} has been approved and is now public.</p>
      <p>Thank you for sharing your experience!</p>
    `
  }),

  reviewRejected: (companyName, notes) => ({
    subject: `Review Update Required - ${companyName}`,
    html: `
      <h2>Review Update Required</h2>
      <p>Your review for ${companyName} needs revision.</p>
      <p><strong>Admin Notes:</strong></p>
      <p>${notes || 'No specific notes provided.'}</p>
      <p>Please review our community guidelines and submit an updated review.</p>
    `
  })
};