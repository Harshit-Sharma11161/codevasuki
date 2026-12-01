# CodeVasuki — Soujanya Module (integrated)

This module has been added to the supplied integrated CodeVasuki project. It reuses Rishabh's existing React shell, navigation, AuthContext, Axios client, CSS system, Express app, MongoDB connection, and shared Problem/Submission/User models.

## Soujanya scope included
- Problems listing and problem details with sample tests.
- Monaco code editor and C++ / Java / Python language selector.
- Submission action and verdict display through the existing `/api/submissions` workflow.
- Leaderboard page using the shared leaderboard API.
- Contest listing and contest details pages, with contest read API and sample contest seed.
- 1v1 battle queue page wired to the agreed Socket.IO event names.

## Important integration boundary
The supplied backend's Socket.IO server currently authenticates sockets but does not yet implement matchmaking or battle room lifecycle. Therefore, the Battles page is the client interface and event-contract integration only; live matchmaking will not work until Harshit's battle engine is mounted. No fake opponent or fake winner is generated.

Contest pages are functional against the included contest read APIs. Sample contests can be inserted with `npm run seed:contests` from `backend/`.

## Files added
- `backend/src/models/Contest.js`
- `backend/src/routes/contest.routes.js`
- `backend/scripts/seedContests.js`
- `frontend/src/pages/Battles.jsx`
- `frontend/src/pages/Contests.jsx`
- `frontend/src/pages/ContestDetail.jsx`
- `frontend/src/styles/soujanya.css`

## Files updated
- `backend/src/app.js` — mounts `/api/contests`
- `backend/package.json` — adds `seed:contests`
- `frontend/src/main.jsx` — registers contest and battle routes
- `frontend/src/components/Layout.jsx` — adds navigation links

## Run
Use the root `README.md` setup instructions. After MongoDB is connected and backend dependencies are installed, run `npm run seed:contests` in `backend/`. Configure Judge0 in `backend/.env` to execute real submissions.

## Known gaps / verification
The source ZIP identifies battle APIs/engine, contest write/admin workflows, rating changes and E2E tests as not yet implemented. This module does not claim those missing server-side features are complete. The current submission runner depends on valid Judge0 RapidAPI credentials.
