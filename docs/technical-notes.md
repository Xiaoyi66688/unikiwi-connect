# Technical Notes

These notes are a short summary of the main technical choices in UniKiwi Connect.

## Frontend

The frontend is built with React. It handles routing, authentication state, post browsing, filtering, post creation, comments, likes and profile pages.

API calls are kept in the frontend utility layer, and the JWT token is stored on the client side for authenticated requests.

## Backend

The backend is built with Express and MongoDB through Mongoose. It provides routes for:

- authentication
- posts
- comments
- likes
- user profile data

Passwords are hashed with bcryptjs. JWT is used for login sessions.

## Data Model

The main models are:

- `User`
- `Post`
- `Comment`

Posts support category tags, emotion tags, likes, comments and optional display-level anonymous mode.

## Limitations

This was a course project rather than a long-term maintained product. Some parts would need more work before real public use, especially:

- moderation and reporting
- stronger privacy design for anonymous posts
- rate limiting
- email verification
- stronger input validation
- better deployment and monitoring

I keep these notes here because they are useful discussion points for interviews, and they show what I would improve next.
