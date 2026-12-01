# Integrated Module Guide

## Module ownership
- Rishabh: landing/home, auth screens, dashboard, profile, navigation and shared UI.
- Soujanya: problem list/detail, Monaco editor, battle screen, contests and leaderboard UI.
- Gagan: Express configuration, MongoDB connection, user model, authentication/JWT and protected user APIs.
- Dhiru: problem CRUD/search, submissions/history, Judge0 evaluation orchestration, Elo rating, leaderboards and contests.
- Harshit: Judge0 execution engine, matchmaking, battle routes, Socket.IO events, timer and winner resolution.

## Shared backend decisions
- One backend package, one Express app, one MongoDB connection and one Socket.IO server.
- Gagan's User/authentication contract is the canonical identity contract.
- Unified Problem model supports Easy/Medium/Hard, sample and hidden tests, language allow-list and resource limits.
- Unified Submission model supports processing/running/completed/failed states, verdicts, execution metrics, Judge0 token and optional battle reference.
- Unified Battle model supports two players, rating snapshots, active/completed state, winner, end time and rating idempotency marker.
- ContestParticipant has a unique `(contest, user)` index.
- All API responses use `{ success, message, data }`; errors use `{ success:false, message, error }`.

## Runtime registration
`server.js` creates the only Socket.IO server, authenticates sockets using the same JWT secret, mounts Harshit's battle REST router, and registers the battle socket handlers. Dhiru's rating service is passed to the battle engine as the completion callback.

## Admin operations
Problem/contest write endpoints are protected by `ADMIN_USER_IDS`. Configure real admin user IDs in backend `.env`; do not remove the check or hardcode an admin account.

## Known operational constraints
- Elo transaction requires MongoDB replica set support.
- Judge0 requires a reachable configured service.
- Matchmaking and timer maps are process-local; run one backend instance unless a shared coordination layer is added.
- External integration tests are not marked passed until run with real services.
