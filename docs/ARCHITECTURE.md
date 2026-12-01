# CodeVasuki Architecture

## System boundaries
- One React SPA (`frontend/`). Rishabh owns landing/dashboard/auth/profile; Soujanya owns problems/editor/battle/leaderboard/contest UI.
- One Express application and one HTTP/Socket.IO server (`backend/`). Gagan owns auth/users; Dhiru owns problems/submissions/ratings/leaderboards/contests; Harshit owns Judge0 adapter and battle engine.
- One MongoDB database with shared Mongoose models.

## Authority and trust
- Backend is authoritative for identity, submissions, verdict persistence, matchmaking, battle state, timer deadlines, winner selection, and rating changes.
- Never execute submitted source code in the Node.js process. Send it only to Judge0.
- Never trust a client-supplied winner, rating, timer value, user ID, or verdict.
- JWT bearer tokens are used for REST and Socket.IO authentication. For this college MVP, browser storage is localStorage; mitigate XSS with output encoding, input validation, dependency hygiene, and a restrictive CSP at deployment.

## Runtime topology
Browser -> React/Vite -> REST `/api/*` and Socket.IO -> single Express server -> MongoDB + Judge0 HTTP API.

## Ports
- Frontend dev server: 5173
- Backend: 5000
- API base: `/api`
- Socket.IO path: `/socket.io`

## Ownership
- Rishabh: shared frontend shell, landing, auth screens, dashboard, profile.
- Soujanya: problems, editor, battle, leaderboard, contest screens.
- Gagan: auth, users, Express foundation, shared models/middleware.
- Dhiru: problems, submissions, ratings, leaderboards, contests.
- Harshit: Judge0 adapter, matchmaking, battle rooms, timer, integration tests/deployment coordination.
