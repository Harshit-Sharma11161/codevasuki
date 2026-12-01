# Harshit Module — Integration Guide

## Shared backend only

Do not create a new Express app, HTTP server, MongoDB connection, JWT secret, or Socket.IO server. Add these feature files to the existing backend and reuse its `User`, `Problem`, `Submission`, `Battle`, and `requireAuth` modules.

## Server wiring

The current starter constructs `app` in `src/app.js`, then creates `io` in `src/server.js`. Refactor the app factory to accept optional `io` and rating callback, or add a function `mountBattleRoutes(app, io, applyBattleRating)` called by `server.js` after `io` is created. The latter should execute:

```js
app.use('/api/battles', createBattleRouter({ io, applyBattleRating }));
registerBattleSockets(io, { applyBattleRating });
```

Import Dhiru's `applyBattleRating` once, after moving it into shared `src/services/rating.service.js` and changing its model imports to shared paths. Call the callback exactly once in the battle finalization flow; do not separately update ratings in another handler.

## Existing model compatibility

`Battle.players` must be an array of two entries with `user`, `ratingBefore`, `ratingAfter`, and optional `submission`. `Battle.problem`, `status`, `durationSeconds`, `startedAt`, `endsAt`, `winner`, `resultReason`, and `ratingAppliedAt` must exist. `Submission` must support `user`, `problem`, `language`, `sourceCode`, `status`, `verdict`, `executionTimeMs`, `memoryKb`, `passedTests`, `totalTests`, `judgeToken`, and `battle`.

If the existing Battle schema does not include `players[].submission`, add it to the existing shared schema; do not register a second Battle model.

## Socket contract

| Event | Direction | Payload |
|---|---|---|
| `queue:join` | client -> server | `{}` |
| `queue:leave` | client -> server | `{}` |
| `match:found` | server -> client | `{ battleId, opponent, problem, durationSeconds, endsAt }` |
| `battle:join` | client -> server | `{ battleId }` |
| `battle:started` | server -> room | `{ battleId, endsAt, durationSeconds }` |
| `battle:tick` | server -> room | `{ remainingSeconds, endsAt }` |
| `battle:opponent-submitted` | server -> room | `{ userId, status }` |
| `battle:finished` | server -> room | `{ battleId, winnerId, reason, ratings }` |
| `battle:error` | server -> client | `{ message, code }` |

The frontend must join the returned battle ID after `match:found`; only then does it receive room timer/result broadcasts.

## Security / operations

- User code is sent only to Judge0, never evaluated in Node.js.
- Hidden tests are loaded server-side and never returned from `GET /api/battles/:id`.
- Do not emit source code or hidden test data to the opponent.
- The server's `endsAt` is authoritative.
- Run a single backend process unless a shared queue and Socket.IO adapter are configured.
- Configure CORS `CLIENT_ORIGIN` to the deployed frontend origin.
