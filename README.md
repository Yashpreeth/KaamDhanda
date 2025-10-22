# KaamDhanda - Job Portal for College Students & Freshers

A comprehensive job portal platform connecting college students and freshers with entry-level job opportunities and internships.

## Tech Stack

- Frontend: React.js with Material-UI
- Backend: Node.js with Express
- Database: PostgreSQL
- State Management: Redux Toolkit
- Form Handling: Formik with Yup validation
- Authentication: JWT

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Getting Started

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd kaamdhanda
\`\`\`

2. Install dependencies:
\`\`\`bash
npm run install-all
\`\`\`

3. Set up the database:
- Create a PostgreSQL database named 'kaamdhanda'
- Update the database configuration in \`backend/.env\`

4. Start the development servers:
\`\`\`bash
npm start
\`\`\`

The frontend will run on http://localhost:3000 and the backend on http://localhost:5000

## Project Structure

\`\`\`
kaamdhanda/
├── frontend/                # React frontend
│   ├── public/
│   └── src/
│       ├── components/     # Reusable components
│       ├── pages/         # Page components
│       ├── features/      # Redux slices
│       ├── services/      # API services
│       └── utils/         # Utility functions
├── backend/                # Node.js backend
│   └── src/
│       ├── config/        # Configuration files
│       ├── controllers/   # Route controllers
│       ├── models/        # Database models
│       ├── routes/        # API routes
│       ├── middleware/    # Custom middleware
│       └── utils/         # Utility functions
└── README.md
\`\`\`

## Features

- User authentication (Student/Fresher, Employer)
- Profile management
- Job posting and application
- Search and filters
- Skill assessment
- Real-time notifications
- Analytics dashboard

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request