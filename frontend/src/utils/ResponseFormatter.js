class ResponseFormatter {
  static success(data = null, message = 'Success', metadata = {}) {
    return {
      success: true,
      message,
      data,
      metadata,
      timestamp: new Date().toISOString()
    };
  }

  static error(message = 'An error occurred', statusCode = 500, errors = null) {
    return {
      success: false,
      message,
      statusCode,
      errors,
      timestamp: new Date().toISOString()
    };
  }

  static paginated(data, page, totalPages, totalItems, additionalData = {}) {
    return this.success({
      items: data,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalItems,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      },
      ...additionalData
    });
  }

  static validationError(errors) {
    return this.error(
      'Validation failed',
      400,
      Array.isArray(errors) ? errors : [errors]
    );
  }

  static notFound(resource = 'Resource') {
    return this.error(`${resource} not found`, 404);
  }

  static unauthorized(message = 'Unauthorized access') {
    return this.error(message, 401);
  }

  static forbidden(message = 'Permission denied') {
    return this.error(message, 403);
  }
}

export default ResponseFormatter;