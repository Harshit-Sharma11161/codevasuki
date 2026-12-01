# Socket.IO Event Contract

Socket handshake: `{ auth: { token: '<JWT>' } }`. User identity is always derived from the JWT.

| Event | Direction | Payload | Purpose |
|---|---|---|---|
| `queue:join` | client -> server | `{}` | Enter rating matchmaking |
| `queue:leave` | client -> server | `{}` | Leave queue |
| `match:found` | server -> client | `{ battleId, opponent, problem, durationSeconds, endsAt }` | Match found |
| `battle:join` | client -> server | `{ battleId }` | Join authorized room |
| `battle:started` | server -> client | `{ battleId, endsAt, durationSeconds }` | Battle active |
| `battle:tick` | server -> room | `{ remainingSeconds, endsAt }` | Server timer |
| `battle:opponent-submitted` | server -> room | `{ userId, status }` | Opponent submitted |
| `battle:finished` | server -> room | `{ battleId, winnerId, reason, ratings }` | Final result |
| `battle:cancelled` | server -> room | `{ battleId, reason }` | Cancellation |
| `battle:error` | server -> client | `{ message, code }` | Safe error |

All battle membership and result decisions are server-side. Source code is not broadcast to opponents.
