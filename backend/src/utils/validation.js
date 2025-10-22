// Validate job posting input
export const validateJobInput = (data) => {
  const {
    title,
    description,
    companyName,
    location,
    type,
    experienceLevel,
    skills,
    requirements,
    responsibilities,
    salaryRange
  } = data;

  // Required fields
  if (!title || !description || !companyName || !location || !type || !experienceLevel) {
    return 'Missing required fields';
  }

  // Title length
  if (title.length < 3 || title.length > 100) {
    return 'Title must be between 3 and 100 characters';
  }

  // Description length
  if (description.length < 10 || description.length > 5000) {
    return 'Description must be between 10 and 5000 characters';
  }

  // Company name length
  if (companyName.length < 2 || companyName.length > 100) {
    return 'Company name must be between 2 and 100 characters';
  }

  // Valid job type
  const validTypes = ['full-time', 'part-time', 'contract', 'internship', 'remote'];
  if (!validTypes.includes(type)) {
    return 'Invalid job type';
  }

  // Valid experience level
  const validExperienceLevels = ['entry', 'intermediate', 'senior', 'lead', 'manager'];
  if (!validExperienceLevels.includes(experienceLevel)) {
    return 'Invalid experience level';
  }

  // Skills array
  if (skills && (!Array.isArray(skills) || skills.some(skill => typeof skill !== 'string'))) {
    return 'Skills must be an array of strings';
  }

  // Requirements array
  if (requirements && !Array.isArray(requirements)) {
    return 'Requirements must be an array';
  }

  // Responsibilities array
  if (responsibilities && !Array.isArray(responsibilities)) {
    return 'Responsibilities must be an array';
  }

  // Salary range
  if (salaryRange) {
    if (!salaryRange.min || !salaryRange.max || salaryRange.min > salaryRange.max) {
      return 'Invalid salary range';
    }
  }

  return null;
};