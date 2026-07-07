# NexusLearn — LMS Frontend

A React + Vite frontend for **NexusLearn**, a Learning Management System. Talks to the [NexusLearn API](../kollege_api) (Express + MongoDB).

## Getting started

```bash
npm install

# point at the API (defaults to http://localhost:3500)
cp .env.example .env

npm run dev   # http://localhost:5173
```

Make sure the API is running and seeded (`npm run seed` in `../kollege_api`).

> **Note (this machine):** the global `node` (Homebrew v25.8.0) is currently broken.
> Use the working keg: `export PATH="/opt/homebrew/Cellar/node@22/22.23.1/bin:$PATH"` (or `brew reinstall node`).

## Demo logins (from the API seed)

| Role    | Username  | Password     |
| ------- | --------- | ------------ |
| HOD     | `hod`     | `hod123`     |
| Teacher | `teacher` | `teacher123` |
| Student | `student` | `student123` |

## Config

- `VITE_API_URL` (in `.env`) — base URL of the API. Defaults to `http://localhost:3500`.

## Auth

Real JWT auth against the API. The access token is attached to every request and
auto-refreshed via the httpOnly refresh cookie (see `src/config/api/axios.js` and
`src/config/api/token.js`). Login/register hit the live backend.

## Tech stack

- React 19 + Vite, React Router v7, Tailwind CSS v4
- Axios (with auth + refresh interceptors), React Toastify

## Features

- Staff/student login + registration (real API, JWT + refresh)
- **Paper hub** (`/dash/paper/:paperId`) with tabs:
  - Notes (+ AI summaries & flashcards)
  - Assignments & submissions (+ AI-drafted feedback for teachers)
  - Quizzes with auto-grading (+ AI quiz generation for teachers)
  - Course content & lessons with progress tracking
  - Announcements
  - Threaded discussions
  - AI Tutor (answers grounded in the paper's notes)
- **AI Assistant** page (`/dash/assistant`) — global study chatbot
- Attendance, internal marks, schedule, staff approvals (original domain)
- Responsive dark/light mode

## Project structure

```
src/
├── Components/
│   ├── AI/          # Global AI Assistant page
│   ├── Learn/       # Paper hub + feature tabs (notes, assignments, quizzes, ...)
│   ├── Forms/       # Login, registration, data forms
│   ├── Layouts/     # Nav, Header, Dash, layouts
│   └── Queries/     # Data-fetching components
├── Hooks/           # UserContext (auth state)
├── config/api/      # axios instance, token store
└── main.jsx
```
# final-frontend
