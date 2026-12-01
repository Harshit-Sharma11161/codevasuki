# CodeVasuki — Integrated Full-Stack Coding Platform

This repository combines the submitted Rishabh + Soujanya frontend project, Gagan authentication/user backend, Dhiru problem/submission/contest/rating APIs, and Harshit Judge0 + battle engine into one React + Express application.

## Architecture
- `frontend/`: React, React Router, custom responsive CSS design system, Monaco Editor, Axios, Socket.IO client.
- `backend/`: one Express application, one MongoDB connection, one HTTP server and one Socket.IO server.
- `backend/src/models/`: shared Mongoose models used by all backend modules.
- `docs/`: API, database, socket and integration contracts plus original module handoff documents.

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- MongoDB Atlas or a MongoDB replica set (rating updates use transactions)
- Judge0 CE endpoint. RapidAPI key/host are optional for self-hosted/public endpoints, but configure them if required by your provider.

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Fill in `MONGODB_URI`, a long random `JWT_SECRET`, `CLIENT_ORIGIN`, and Judge0 settings. To allow problem/contest administration, add the MongoDB user IDs of administrators to comma-separated `ADMIN_USER_IDS`.

Start:
```bash
npm run dev
```
API health check: `GET http://localhost:5000/api/health`.

Seed starter problems and contests (optional, run in a second terminal after backend env is configured):
```bash
npm run seed
npm run seed:contests
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env` (the default is already this value).

## Main API routes
- Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
- Users: `/api/users/profile`, `/api/users/:id`
- Problems: `/api/problems`
- Submissions: `/api/submissions`
- Leaderboards: `/api/leaderboard/global`, `/api/leaderboard/university`, `/api/leaderboard/:userId`
- Contests: `/api/contests`
- Battles: `/api/battles/:id`, `/api/battles/:id/submissions`

Protected REST routes require `Authorization: Bearer <JWT>`. Socket.IO clients authenticate with `{ auth: { token } }`.

## Judge0 configuration
The engine uses `JUDGE0_BASE_URL`, optional `JUDGE0_API_KEY` and `JUDGE0_API_HOST`, and configurable polling/timeouts. C++, Java and Python use Judge0 language IDs 54, 62 and 71 respectively. User code is never executed inside the Express process.

## Battle flow
1. Authenticated clients connect to Socket.IO.
2. Client emits `queue:join`; server matches ratings within `MATCHMAKING_RATING_RANGE`.
3. Server creates a battle and emits `match:found`.
4. Both users emit `battle:join`.
5. Server-owned timer emits `battle:tick`.
6. Players submit through `POST /api/battles/:id/submissions`.
7. Harshit's battle engine resolves winner/draw and calls Dhiru's `applyBattleRating`.
8. Elo updates are protected by a transaction and `ratingAppliedAt` idempotency guard.

## Important integration configuration
- `ADMIN_USER_IDS` must contain actual admin user ObjectIds. No user is silently promoted to admin.
- MongoDB must support transactions (MongoDB Atlas or replica set) for Elo rating updates.
- A Judge0 service and valid credentials/endpoint are required for real code execution.
- The in-memory matchmaking queue/timer state is suitable for a single backend instance. Active battle timers and user locks are reconstructed from MongoDB on backend startup, but multi-instance deployment still needs shared queue/timer coordination (e.g. Redis) before horizontal scaling.
- The module set has been statically inspected and combined. Backend JavaScript syntax checks passed. A frontend production build and live MongoDB, Judge0, two-user Socket.IO battle, and browser end-to-end tests require dependencies/external services/credentials and are not claimed as passed.

## Start commands
Backend: `cd backend && npm install && npm run dev`
Frontend: `cd frontend && npm install && npm run dev`

See `docs/INTEGRATION_GUIDE.md`, `docs/API_CONTRACT.md`, `docs/DATABASE_SCHEMA.md`, and `docs/SOCKET_EVENTS.md`.
