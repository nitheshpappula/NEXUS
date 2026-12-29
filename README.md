NEXUS â€” Full-Stack Web Application

NEXUS is a full-stack web application built using React.js, Node.js, Express.js, Prisma and PostgreSQL. It provides user authentication and an interface for managing workspaces, projects and tasks.

Live Demo

Frontend: https://nexus-frontend-60uj.onrender.com

GitHub Repository: https://github.com/nitheshpappula/NEXUS

Features

- User registration and login.
- JWT-based user authentication.
- Protected API routes.
- Interactive dashboard.
- Workspace management.
- Project and task-related application modules.
- Responsive frontend interface.
- Password visibility toggle.
- PostgreSQL database integration.

Technology Stack

Frontend

- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

Backend

- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs
- Nodemailer

Deployment

- Render â€” Frontend and backend hosting.
- Neon â€” PostgreSQL database hosting.
- GitHub â€” Source code management.

## Project Structure

```text
NEXUS/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── routes/
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```
Local Installation and Setup

Prerequisites

- Node.js and npm
- PostgreSQL database
- Git

1. Clone the repository

git clone https://github.com/nitheshpappula/NEXUS.git
cd NEXUS

2. Install frontend dependencies

cd client
npm install

Create a ".env" file inside the "client" directory:

VITE_API_URL=http://localhost:5000/api

Start the frontend:

npm run dev

3. Install backend dependencies

Open another terminal from the project root:

cd NEXUS/server
npm install

Create a ".env" file inside the "server" directory:

PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_random_secret
FRONTEND_URL=http://localhost:5173
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_password

Replace the example values with your own configuration. Never commit real credentials to GitHub.

4. Set up the database

From the server directory, run:

npx prisma generate

Apply the existing database migrations:

npx prisma migrate deploy

5. Start the backend

npm run dev

The backend runs at:

"http://localhost:5000"

The frontend runs at:

"http://localhost:5173"

API Overview

The backend exposes REST API routes for:

Route| Purpose
"/api/auth"| Authentication
"/api/workspaces"| Workspace operations
"/api/projects"| Project operations
"/api/tasks"| Task operations
"/api/test-db"| Database connectivity check

Protected routes use JWT authentication.

Deployment

The application is deployed using:

- Render for frontend hosting.
- Render for backend hosting.
- Neon PostgreSQL for database hosting.

Environment variables are configured separately in the hosting environment rather than committed to the repository.

Future Improvements

Planned improvements include:

- Additional account settings functionality.
- Forgot-password and password-reset user flows.
- Further production improvements and feature enhancements.

Author

Developed as a full-stack web development project.

Project: NEXUS
