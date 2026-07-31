# UniKiwi Connect

UniKiwi Connect is a full-stack web app I built for a university course project. The idea came from my own experience as an international student in New Zealand: useful information is often scattered across group chats, social media, school pages and friends' advice, so I wanted to try building a small community platform around that problem.

The project is not a production service. It is kept close to the final submitted version, with only small cleanup for safe public sharing.

## What It Does

- Account registration and login with JWT authentication
- Create, browse, search and filter posts
- Post categories such as housing, visa, jobs, study, social and mental health
- Optional display-level anonymous posting
- Comments and likes
- User profile page with basic activity information
- English and Chinese interface text
- Responsive layout for desktop and mobile screens

## Tech Stack

Frontend:

- React
- React Router
- CSS

Backend:

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs

Deployment used during development:

- Vercel for the frontend
- Render or similar Node hosting for the backend
- MongoDB Atlas for the database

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

## Notes

- Anonymous posting is implemented as display-level anonymity. The UI can show a post as `Anonymous`, while the backend still keeps the author relationship for basic account and permission logic.
- The app was built as a course project, so some parts are intentionally simple.
- If I continued the project, I would improve moderation, school email verification, search quality, private messaging and image uploads.

## What I Learned

This was one of my first complete full-stack projects. I used it to practise connecting a React frontend with an Express API, designing MongoDB models, handling authentication, and debugging frontend/backend integration issues.

The most useful part was not just writing separate pages or API routes, but understanding how data moves through the whole app: from user input, to API request, to database update, and back to the UI.
