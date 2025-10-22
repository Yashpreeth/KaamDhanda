export const validateCompanyInput = (data) => {
  const errors = [];

  // Required fields
  const requiredFields = ['name', 'description', 'size', 'industry', 'headquarters'];
  requiredFields.forEach(field => {
    if (!data[field]) {
      errors.push(`${field} is required`);
    }
  });

  // Name validation
  if (data.name && (data.name.length < 2 || data.name.length > 100)) {
    errors.push('Company name must be between 2 and 100 characters');
  }

  // Description validation
  if (data.description && (data.description.length < 50 || data.description.length > 5000)) {
    errors.push('Company description must be between 50 and 5000 characters');
  }

  // Website validation (if provided)
  if (data.website) {
    try {
      new URL(data.website);
    } catch (error) {
      errors.push('Invalid website URL');
    }
  }

  // Size validation
  const validSizes = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'];
  if (data.size && !validSizes.includes(data.size)) {
    errors.push('Invalid company size');
  }

  // Founded year validation
  if (data.foundedYear) {
    const year = parseInt(data.foundedYear);
    const currentYear = new Date().getFullYear();
    if (isNaN(year) || year < 1800 || year > currentYear) {
      errors.push(`Founded year must be between 1800 and ${currentYear}`);
    }
  }

  // Social media validation (if provided)
  if (data.socialMedia) {
    if (typeof data.socialMedia !== 'object') {
      errors.push('Social media must be an object');
    } else {
      const validPlatforms = ['linkedin', 'twitter', 'facebook', 'instagram'];
      Object.keys(data.socialMedia).forEach(platform => {
        if (!validPlatforms.includes(platform.toLowerCase())) {
          errors.push(`Invalid social media platform: ${platform}`);
        }
        try {
          new URL(data.socialMedia[platform]);
        } catch (error) {
          errors.push(`Invalid URL for ${platform}`);
        }
      });
    }
  }

  return errors.length > 0 ? errors.join(', ') : null;
};