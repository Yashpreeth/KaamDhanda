import emailService from './emailService.js';
import { emailTemplates } from '../utils/emailTemplates.js';
import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Review from '../models/Review.js';

class NotificationService {
  // Company notifications
  async sendCompanyVerificationNotification(companyId, isVerified, notes) {
    try {
      const company = await Company.findByPk(companyId, {
        include: [{ model: User, as: 'owner' }]
      });

      if (!company || !company.owner) return;

      const template = isVerified
        ? emailTemplates.companyVerified(company.name)
        : emailTemplates.companyRejected(company.name, notes);

      await emailService.sendEmail(
        company.owner.email,
        template.subject,
        template.html
      );
    } catch (error) {
      console.error('Company verification notification failed:', error);
    }
  }

  // Job notifications
  async sendJobStatusNotification(jobId, status, notes) {
    try {
      const job = await Job.findByPk(jobId, {
        include: [
          { model: Company, include: [{ model: User, as: 'owner' }] }
        ]
      });

      if (!job || !job.Company || !job.Company.owner) return;

      const template = status === 'approved'
        ? emailTemplates.jobApproved(job.title, job.Company.name)
        : emailTemplates.jobRejected(job.title, job.Company.name, notes);

      await emailService.sendEmail(
        job.Company.owner.email,
        template.subject,
        template.html
      );
    } catch (error) {
      console.error('Job status notification failed:', error);
    }
  }

  // Review notifications
  async sendReviewStatusNotification(reviewId, status, notes) {
    try {
      const review = await Review.findByPk(reviewId, {
        include: [
          { model: User, as: 'reviewer' },
          { model: Company, as: 'reviewedCompany' }
        ]
      });

      if (!review || !review.User) return;

      const template = status === 'approved'
        ? emailTemplates.reviewApproved(review.Company.name)
        : emailTemplates.reviewRejected(review.Company.name, notes);

      await emailService.sendEmail(
        review.User.email,
        template.subject,
        template.html
      );

      // If review is approved, also notify company owner
      if (status === 'approved') {
        const company = await Company.findByPk(review.companyId, {
          include: [{ model: User, as: 'owner' }]
        });

        if (company && company.owner) {
          const companyTemplate = {
            subject: `New Review Posted - ${company.name}`,
            html: `
              <h2>New Review Posted</h2>
              <p>A new review has been posted for ${company.name}.</p>
              <p>Overall Rating: ${review.overallRating}/5</p>
              <p>You can view the full review in your company dashboard.</p>
            `
          };

          await emailService.sendEmail(
            company.owner.email,
            companyTemplate.subject,
            companyTemplate.html
          );
        }
      }
    } catch (error) {
      console.error('Review status notification failed:', error);
    }
  }

  // Batch notifications for admin dashboard
  async sendDailyAdminSummary() {
    try {
      const [pendingCompanies, pendingJobs, pendingReviews] = await Promise.all([
        Company.count({ where: { isVerified: false } }),
        Job.count({ where: { status: 'pending' } }),
        Review.count({ where: { status: 'pending' } })
      ]);

      const admins = await User.findAll({
        where: { role: 'admin' }
      });

      const template = {
        subject: 'Daily Admin Dashboard Summary',
        html: `
          <h2>Daily Admin Dashboard Summary</h2>
          <h3>Pending Items:</h3>
          <ul>
            <li>Companies pending verification: ${pendingCompanies}</li>
            <li>Jobs pending approval: ${pendingJobs}</li>
            <li>Reviews pending moderation: ${pendingReviews}</li>
          </ul>
          <p>Please log in to the admin dashboard to process these items.</p>
        `
      };

      for (const admin of admins) {
        await emailService.sendEmail(
          admin.email,
          template.subject,
          template.html
        );
      }
    } catch (error) {
      console.error('Admin summary notification failed:', error);
    }
  }
}

const notificationService = new NotificationService();
export default notificationService;