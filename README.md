# MovieMinds (CineReview) — Fullstack Vite + React + Node.js (Local Dev)

This repository contains a fullstack movie review application (frontend + backend).
It uses Vite + React + TypeScript for the frontend and an Express + MongoDB backend.

This README documents the project purpose, repository layout, environment variables, available scripts, how to run the app locally, API routes, and seeding instructions — everything needed to get the project ready for development or for publishing to GitHub.

## Table of contents

- Project overview
- Repo structure
- Tech stack
- Prerequisites
- Environment variables
- Install & run (development and production)
- API endpoints (summary)
- Database seeding
- Tests & linting
- Contributing
- Licensing

## Project overview

MovieMinds (a.k.a. CineReview) is a movie review platform where users can register, browse movies, leave reviews, like reviews, and admins can manage movies, users and moderate reviews. The project is split into two logical parts:

- frontend/: a Vite + React + TypeScript app (UI components, pages, API client)
- backend/: an Express.js REST API with MongoDB (Mongoose) models, authentication and admin controls

The repository is configured to run both frontend and backend concurrently in development.

## Repo structure

Top-level files/directories (important ones):

- `package.json` — root scripts to run frontend + backend together
- `vite.config.ts`, `tsconfig.json` — frontend build & TS config
- `src/` — frontend source code (React + TypeScript)
	- `src/pages` — top-level routes/pages (Home, MovieDetails, Profile, AdminDashboard, etc.)
	- `src/components` — React components and UI primitives
	- `src/api/api.js` — frontend API client wrapper
	- `src/contexts` — React contexts (e.g. `AuthContext`)
	- `src/types` — shared TS types

- `backend/` — server-side code
	- `backend/server.js` — Express app entry
	- `backend/config/database.js` — MongoDB connection helper
	- `backend/controllers/` — route controllers (auth, movies, reviews, users)
	- `backend/routes/` — Express routes mounted under `/api/*`
	- `backend/models/` — Mongoose models (User, Movie, Review)
	- `backend/middleware/` — auth, validation helpers
	- `backend/seeders/movieSeeder.js` — sample data seeder
	- `backend/package.json` — backend dependencies & scripts

Other supporting files include Tailwind config and a set of UI primitives under `src/components/ui`.

## Tech stack

- Frontend: Vite, React 18, TypeScript, Tailwind CSS, Radix UI primitives
- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: JWT (jsonwebtoken), bcryptjs for password hashing
- Utilities: dotenv, helmet, express-rate-limit, cors

## Prerequisites

Make sure you have the following installed on your machine:

- Node.js 18+ and npm (or nvm to manage versions)
- MongoDB (local) or a MongoDB Atlas connection string

On macOS with zsh you can check versions:

```bash
node -v
npm -v
```

## Environment variables

Create a `.env` file in the `backend/` directory (or set env vars in your environment). The backend expects the following variables (these are the commonly used ones in the codebase):

Required (recommended):

- `MONGODB_URI` — MongoDB connection string (defaults to `mongodb://127.0.0.1:27017/movieminds` if not provided)
- `JWT_SECRET` — secret string used to sign JWT tokens
- `JWT_EXPIRE` — token expiry (e.g. `7d`) — optional (defaults to `7d`)
- `PORT` — backend port (default 5000)
- `NODE_ENV` — `development` or `production`
- `FRONTEND_URL` — frontend URL to allow CORS when in production (e.g. `https://yourdomain.com`)

Optional (depends on features used):

- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — if image uploads use Cloudinary

Example `.env` (backend/.env):

```env
MONGODB_URI=mongodb://127.0.0.1:27017/movieminds
JWT_SECRET=your-very-secure-secret
JWT_EXPIRE=7d
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
# CLOUDINARY_CLOUD_NAME=...
# CLOUDINARY_API_KEY=...
# CLOUDINARY_API_SECRET=...
```

Security note: don't commit your `.env` file to source control. Add it to `.gitignore`.

## Install & run

The repository includes a root `package.json` that will run the frontend and backend concurrently.

From project root:

Install dependencies (root + backend will be used by scripts):

```bash
npm install
```

Development (runs frontend dev server and backend with nodemon concurrently):

```bash
npm run dev
```

Common scripts available from the root `package.json`:

- `npm run dev` — runs both frontend (Vite) and backend (nodemon) concurrently
- `npm run dev:frontend` — run only the frontend Vite server
- `npm run dev:backend` — run only the backend (cd into `backend` and run `npm run dev`)
- `npm run build` — build the frontend for production
- `npm run preview` — preview the built frontend
- `npm run seed` — run backend seeder to populate sample data

Backend scripts (inside `backend/package.json`):

- `npm run dev` — `nodemon server.js` (development)
- `npm start` — `node server.js` (production)
- `npm run seed` — run `seeders/movieSeeder.js --seed` to populate sample users, movies and reviews

Run backend individually for debugging:

```bash
cd backend
npm install
npm run dev
```

Then open the frontend (if running concurrently, Vite is usually on `http://localhost:5173`).

## API summary (routes)

The backend mounts API routes under `/api`. A quick summary of the available endpoints (check controllers for full behavior and payloads):

- Authentication (`/api/auth`)
	- POST `/register` — register new user (validation applied)
	- POST `/login` — login and receive JWT
	- GET `/me` — get current user (protected)
	- PUT `/profile` — update profile (protected)
	- PUT `/password` — change password (protected)
	- POST `/logout` — logout (protected)

- Movies (`/api/movies`)
	- GET `/` — list movies (public)
	- GET `/genres` — list available genres
	- GET `/featured` — featured movies
	- GET `/:id` — movie detail (public)
	- POST `/` — create movie (protected, admin)
	- PUT `/:id` — update movie (protected, admin)
	- DELETE `/:id` — delete movie (protected, admin)
	- GET `/admin/stats` — admin-only movie stats

- Reviews (`/api/reviews`)
	- GET `/movie/:movieId` — reviews for a movie (public)
	- GET `/user/:userId` — reviews by a user (public)
	- GET `/:id` — review detail
	- POST `/movie/:movieId` — create or update a review for a movie (protected)
	- PUT `/:id` — update review (protected)
	- DELETE `/:id` — delete review (protected)
	- POST `/:id/like` — toggle like on review (protected)
	- GET `/admin/all` — admin route to list all reviews
	- PUT `/:id/moderate` — admin moderation of review

- Users (`/api/users`)
	- GET `/` — list users (admin)
	- GET `/:id` — get public user profile
	- PUT `/:id` — update user (admin)
	- DELETE `/:id` — delete user (admin)
	- GET `/admin/stats` — admin user stats
	- PUT `/:id/toggle-status` — toggle user active/status (admin)

Health check:
	- GET `/api/health` — returns basic server status and timestamp

Auth & security:
- JWT tokens are used for authentication. The `middleware/auth.js` issues and validates tokens using `JWT_SECRET` and optional `JWT_EXPIRE`.
- Helmet and express-rate-limit are enabled in `server.js` for basic security and rate limiting.

## Database seeding

The project includes a seeder at `backend/seeders/movieSeeder.js` to populate sample users, movies and reviews for local development.

Usage:

```bash
cd backend
npm run seed
```

Alternatively (directly):

```bash
node seeders/movieSeeder.js --seed
```

The seeder creates sample admin and regular users. It prints admin credentials when complete:

- Admin: `admin@movieminds.com` / `Admin123!`
- Sample user: `john@example.com` / `Password123!`

Important: running the seeder clears the `users`, `movies` and `reviews` collections before inserting sample data.

## Tests & linting

- ESLint is configured (use `npm run lint` at the root). There are no unit tests included in this repository by default.

## Troubleshooting & common notes

- MongoDB connection issues: ensure `MONGODB_URI` is correct and MongoDB is running. Check `backend/config/database.js` for defaults.
- CORS: if the frontend is served from a different origin in production, set `FRONTEND_URL` in your backend `.env`.
- JWT auth: ensure `JWT_SECRET` is set; otherwise token signing/verification will fail.

## Contributing

Contributions are welcome. A suggested contribution flow:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/your-feature`.
3. Install deps and run the app locally to verify changes.
4. Make a pull request with a clear description and tests where appropriate.

Before submitting PRs, please make sure to:

- Keep commits atomic and well named.
- Don’t commit sensitive data (.env files, secrets).

## License

This project uses the MIT License.

## Quick summary (commands)

Install and start development (root):

```bash
npm install
npm run dev
```


Seed the database:

```bash
npm run seed
```

Run backend only:

```bash
cd backend
npm install
npm run dev
```

That's it — the app should be available from the Vite dev server (default http://localhost:5173) and the backend API on http://localhost:5000 (or the `PORT` you set).



