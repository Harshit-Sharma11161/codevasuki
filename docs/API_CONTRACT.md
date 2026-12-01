# API Contract

Base URL: `/api`. Success: `{ success:true, message, data }`. Error: `{ success:false, message, error:{ code } }`. Protected routes use `Authorization: Bearer <JWT>`.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | No | Register |
| POST | `/auth/login` | No | Login |
| GET | `/auth/me` | Yes | Current user |
| GET/PATCH | `/users/profile` | Yes | Read/update profile |
| GET | `/users/:id` | Yes | Public user details |
| GET | `/problems` | No | Search/filter/list |
| GET | `/problems/:id` | No | Problem detail, hidden tests excluded |
| POST/PATCH/DELETE | `/problems[/:id]` | Admin | Create/update/unpublish |
| POST | `/submissions` | Yes | Evaluate practice submission |
| GET | `/submissions/history` | Yes | Current user's history |
| GET | `/submissions/problem/:problemId` | Yes | Current user's submissions for a problem |
| GET | `/submissions/:id` | Yes | Own submission details |
| GET | `/leaderboard/global` | No | Global rankings |
| GET | `/leaderboard/university?university=...` | No | University rankings |
| GET | `/leaderboard/:userId` | No | User rank |
| GET/POST | `/contests` | Read public; create admin | List/create contests |
| GET | `/contests/:id` | No | Contest details |
| POST | `/contests/:id/participate` | Yes | Register |
| GET | `/contests/:id/leaderboard` | No | Contest rankings |
| GET | `/battles/:id` | Participant | Battle details |
| POST | `/battles/:id/submissions` | Participant | Submit battle solution |

Problem filters: `search`, `difficulty`, `tag`, `page`, `limit`. Submission payload: `{ problemId, language, sourceCode }`. Battle submission payload: `{ language, sourceCode }`. Supported languages: `cpp`, `java`, `python`.
