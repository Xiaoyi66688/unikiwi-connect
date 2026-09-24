# UniKiwi Connect

UniKiwi Connect is a bilingual full-stack community application for
international students in New Zealand. I built the React frontend, Express API,
and MongoDB data layer to bring scattered student-life information into a
searchable space. The project was developed as part of my university studies.

## Features

- Account registration and login with JWT authentication
- Create, browse, search and filter posts
- Post categories such as housing, visa, jobs, study, social and mental health
- Optional display-level anonymous posting
- Comments and likes
- User profile page with basic activity information
- English and Chinese interface text
- Responsive layout for desktop and mobile screens

## Implementation

- **Frontend:** React, React Router, and CSS for responsive pages, bilingual
  interface text, post browsing, search, and account-aware interactions.
- **API:** Node.js and Express routes for authentication, posts, comments,
  likes, and profiles.
- **Data and auth:** MongoDB Atlas with Mongoose models; JWT-based sessions and
  bcryptjs password hashing.

The user flow connects React forms and views to the Express API and MongoDB
models, from account registration through posting, discovery, and interaction.

## Project Structure

```text
UniKiwi-Connect/
├── unikiwi-connect/      # React frontend
├── unikiwi-backend/      # Express + MongoDB backend
└── docs/                 # Planning notes and project documentation
```

## Local Setup

### Backend

```bash
cd unikiwi-backend
npm install
cp .env.example .env
npm run dev
```

Update `.env` with your own MongoDB URI and JWT secret.

### Frontend

```bash
cd unikiwi-connect
npm install
cp .env.example .env
npm start
```

By default, the frontend expects the backend API to run locally.

## Design Notes

- Anonymous posting is implemented as display-level anonymity. The UI can show a post as `Anonymous`, while the backend still keeps the author relationship for basic account and permission logic.
- [Technical notes](docs/technical-notes.md) cover the API, data model, and
  potential extensions. [Project planning](docs/project-planning.md) records the
  original product ideas separately from the implemented features above.
