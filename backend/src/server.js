import 'dotenv/config';
import http from 'http';
import jwt from 'jsonwebtoken';
import { Server as SocketServer } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { createBattleRouter } from './routes/battle.routes.js';
import { registerBattleSockets } from './sockets/battle.socket.js';
import { applyBattleRating } from './services/rating.service.js';
import { restoreActiveBattles } from './services/battle.engine.js';

const port = Number(process.env.PORT || 5000);
const server = http.createServer(app);
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',');
const io = new SocketServer(server, { cors: { origin: origins, methods: ['GET', 'POST'] } });

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token || !process.env.JWT_SECRET) return next(new Error('Authentication required'));
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('_id username rating');
    if (!user) return next(new Error('Invalid user'));
    socket.user = user;
    next();
  } catch {
    next(new Error('Invalid socket token'));
  }
});

app.use('/api/battles', createBattleRouter({ io, applyBattleRating }));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found', error: { code: 'NOT_FOUND' } }));
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error', error: { code: err.code || 'INTERNAL_ERROR' } });
});
registerBattleSockets(io, { applyBattleRating });

await connectDB();
const restoredBattles = await restoreActiveBattles(io, applyBattleRating);
console.log(`Restored ${restoredBattles} active battle(s)`);
server.listen(port, () => console.log(`CodeVasuki API listening on ${port}`));
