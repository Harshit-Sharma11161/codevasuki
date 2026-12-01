# Harshit Deployment Coordination Checklist

- Deploy the single shared Express/Socket.IO backend; do not deploy the battle engine as a separate server.
- Set `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` using the existing backend configuration.
- Add Judge0 settings from `.env.harshit.example` to the hosting provider's secret environment configuration. Never commit actual keys.
- Use MongoDB Atlas or another replica-set deployment because Dhiru's Elo update service uses transactions.
- Ensure the hosting platform supports persistent WebSocket connections and configure proxy timeouts accordingly.
- Keep at least one backend instance while matchmaking uses the in-memory queue. For multiple instances, add Redis-backed matchmaking and a Socket.IO Redis adapter before scaling horizontally.
- Configure health checks against `/api/health` and monitor Judge0 timeout/error rates, socket disconnects, and battle-finalization failures.
- Set production CORS to the exact frontend origin(s), HTTPS/WSS only, and apply platform-level rate limits.
- Run the two-user integration checklist in `TESTING.md` after deployment with real Judge0 credentials.
