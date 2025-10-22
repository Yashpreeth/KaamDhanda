import User from './User.js';
import Job from './Job.js';
import Company from './Company.js';
import Review from './Review.js';
import Appeal from './Appeal.js';

// User - Company associations
User.hasOne(Company, {
  foreignKey: 'employerId',
  as: 'ownedCompany'
});
Company.belongsTo(User, {
  foreignKey: 'employerId',
  as: 'owner'
});

// Company - Job associations
Company.hasMany(Job, {
  foreignKey: 'companyId',
  as: 'jobListings'
});
Job.belongsTo(Company, {
  foreignKey: 'companyId',
  as: 'companyProfile'
});

// User - Job associations (already defined in Job model, but included here for completeness)
User.hasMany(Job, {
  foreignKey: 'employerId',
  as: 'postedJobs'
});
Job.belongsTo(User, {
  foreignKey: 'employerId',
  as: 'postedBy'
});

// Review associations
User.hasMany(Review, {
  foreignKey: 'userId',
  as: 'userReviews'
});
Review.belongsTo(User, {
  foreignKey: 'userId',
  as: 'reviewer'
});

Company.hasMany(Review, {
  foreignKey: 'companyId',
  as: 'companyReviews'
});
Review.belongsTo(Company, {
  foreignKey: 'companyId',
  as: 'reviewedCompany'
});

// Appeal associations
Review.hasOne(Appeal, {
  foreignKey: 'reviewId',
  as: 'appeal'
});
Appeal.belongsTo(Review, {
  foreignKey: 'reviewId',
  as: 'appealedReview'
});

User.hasMany(Appeal, {
  foreignKey: 'userId',
  as: 'userAppeals'
});
Appeal.belongsTo(User, {
  foreignKey: 'userId',
  as: 'appellant'
});

User.hasMany(Appeal, {
  foreignKey: 'adminId',
  as: 'handledAppeals'
});
Appeal.belongsTo(User, {
  foreignKey: 'adminId',
  as: 'handledBy'
});

export { User, Job, Company, Review, Appeal };