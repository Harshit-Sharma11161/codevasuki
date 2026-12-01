# Harshit Engine Test Plan

## Automated syntax check

From the backend root, run `node --check` on the merged feature files. This validates JavaScript syntax only; it does not prove database, socket, or Judge0 integration.

## Judge0 checks (requires credentials)

For each of `cpp`, `java`, `python`, submit a valid program and verify Accepted. Also test wrong output, compile error, runtime error, TLE, and polling timeout. Confirm raw user code is never executed by Node.

## Matchmaking checks (requires MongoDB and two JWT users)

1. Connect two clients with distinct valid JWTs.
2. Emit `queue:join` from both; verify exactly one match and one shared battle ID.
3. Verify both receive same public problem, opponent metadata, and server `endsAt`.
4. Join the battle room from both clients; verify server timer ticks.
5. Verify a third user cannot access either player's battle state.
6. Verify one player cannot queue twice or join two active battles.

## Result checks

- First Accepted battle submission completes battle and records winner.
- Wrong Answer does not finish battle.
- Timeout completes as draw when nobody solves.
- Disconnect follows the forfeit policy.
- Repeated submissions / repeated finalization do not produce duplicate winners or Elo updates.
- `ratingAppliedAt` is set once and both users' counters/rating update in Dhiru's transaction.

## Integration checks

Use the shared backend, shared models, shared auth middleware, one MongoDB connection, and one Socket.IO server. Verify the Soujanya battle page uses the same event names and the Rishabh/Soujanya auth context's JWT. Test with a MongoDB replica set and valid Judge0 credentials. Do not label tests as passed until actually executed.
