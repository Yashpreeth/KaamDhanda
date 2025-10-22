# API Documentation

## Authentication Endpoints

### POST /api/auth/register
Register a new user.
```json
{
  "name": "string",
  "email": "string",
  "password": "string",
  "role": "user | employer | admin"
}
```

### POST /api/auth/login
Login with credentials.
```json
{
  "email": "string",
  "password": "string"
}
```

## Company Endpoints

### POST /api/companies
Create a new company profile.
```json
{
  "name": "string",
  "industry": "string",
  "description": "string",
  "location": "string",
  "website": "string",
  "size": "string"
}
```

### GET /api/companies/:id
Get company details.

### PUT /api/companies/:id
Update company profile.

## Job Endpoints

### POST /api/jobs
Create a new job listing.
```json
{
  "title": "string",
  "description": "string",
  "requirements": "string",
  "type": "full-time | part-time | contract",
  "location": "string",
  "salary": {
    "min": "number",
    "max": "number",
    "currency": "string"
  }
}
```

### GET /api/jobs
Get job listings with filters.
Query parameters:
- type: Job type
- location: Job location
- page: Page number
- limit: Results per page

## Review Endpoints

### POST /api/companies/:companyId/reviews
Create a company review.
```json
{
  "title": "string",
  "review": "string",
  "workLifeBalance": "number (1-5)",
  "compensation": "number (1-5)",
  "careerGrowth": "number (1-5)",
  "culture": "number (1-5)",
  "pros": "string",
  "cons": "string",
  "employmentStatus": "current | former",
  "jobTitle": "string",
  "location": "string",
  "employmentDuration": "string"
}
```

### GET /api/companies/:companyId/reviews
Get company reviews.
Query parameters:
- page: Page number
- limit: Results per page
- sort: "newest" | "helpful" | "rating"

### POST /api/reviews/:reviewId/helpful
Mark a review as helpful.

## Appeal Endpoints

### POST /api/appeals
Submit an appeal for a review.
```json
{
  "reviewId": "string",
  "reason": "string (50-1000 chars)",
  "additionalInfo": "string (optional)"
}
```

### GET /api/appeals
Get appeals (Admin only).
Query parameters:
- status: "pending" | "approved" | "rejected"
- page: Page number
- limit: Results per page

### PUT /api/appeals/:id
Process an appeal (Admin only).
```json
{
  "status": "approved | rejected",
  "adminNotes": "string"
}
```

## Admin Endpoints

### GET /api/admin/dashboard
Get admin dashboard statistics.

### GET /api/admin/users
Get all users with filters.

### PUT /api/admin/companies/:id/verify
Verify a company profile.

### GET /api/admin/reviews/pending
Get pending reviews for moderation.

### PUT /api/admin/reviews/:id/moderate
Moderate a review.
```json
{
  "status": "approved | rejected",
  "reason": "string (optional)"
}
```

## Error Responses
All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Permission denied"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```