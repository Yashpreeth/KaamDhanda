import { ApiError } from '../utils/ApiError.js';

export const validateReviewRoute = (req, res, next) => {
    try {
        const reviewIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        const { reviewId } = req.params;
        
        console.log('Route validation starting:', {
            originalUrl: req.originalUrl,
            path: req.path,
            baseUrl: req.baseUrl,
            reviewId,
            timestamp: new Date().toISOString()
        });

        // Validate reviewId format first
        if (!reviewId || !reviewIdPattern.test(reviewId)) {
            throw new ApiError(400, 'Invalid review ID format');
        }

        // Split the URL and remove empty segments
        const fullPath = req.originalUrl;
        const segments = fullPath.split('/').filter(Boolean);
        
        console.log('URL analysis:', {
            fullPath,
            segments,
            segmentCount: segments.length
        });

        // Check for any segments containing 'status' other than the last one
        const statusSegments = segments.filter(s => s.includes('status'));
        if (statusSegments.length > 1) {
            throw new ApiError(400, 'Invalid URL: Multiple status segments detected');
        }

        // Strict validation of URL structure
        const expectedPattern = new RegExp(
            `^/api/admin/reviews/${reviewId}/status$`
        );

        if (!expectedPattern.test(fullPath)) {
            throw new ApiError(400, 'Invalid URL structure');
        }

        // Additional check for malformed segments
        if (segments.some(segment => 
            segment !== 'api' && 
            segment !== 'admin' && 
            segment !== 'reviews' && 
            segment !== 'status' && 
            segment !== reviewId
        )) {
            throw new ApiError(400, 'Invalid URL: Contains unexpected segments');
        }

        console.log('Route validation passed');
        next();
    } catch (error) {
        console.error('Route validation error:', error);
        next(error);
    }
};

export const validateStatusValue = (req, res, next) => {
    const { status } = req.body;
    const validStatuses = ['approved', 'rejected', 'pending'];
    
    if (!status || !validStatuses.includes(status)) {
        throw new ApiError(400, 'Invalid status value');
    }

    next();
};