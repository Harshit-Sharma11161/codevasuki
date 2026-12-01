import { enqueuePlayer, leaveQueue, joinBattle, cancelBattleForDisconnect } from '../services/battle.engine.js';

export function registerBattleSockets(io, { applyBattleRating } = {}) {
  io.on('connection', socket => {
    socket.on('queue:join', async (_payload = {}, ack) => {
      try { const result = await enqueuePlayer(socket.user, io, applyBattleRating); ack?.({ success: true, data: result }); }
      catch (error) { socket.emit('battle:error', { message: error.message, code: 'QUEUE_ERROR' }); ack?.({ success: false, message: error.message }); }
    });
    socket.on('queue:leave', (_payload = {}, ack) => { leaveQueue(socket.user._id); ack?.({ success: true }); });
    socket.on('battle:join', async ({ battleId } = {}, ack) => {
      try { const battle = await joinBattle(socket.user._id, battleId, socket); ack?.({ success: true, data: { battleId: String(battle._id), status: battle.status } }); }
      catch (error) { socket.emit('battle:error', { message: error.message, code: 'BATTLE_JOIN_ERROR' }); ack?.({ success: false, message: error.message }); }
    });
    socket.on('disconnect', async () => {
      try { await cancelBattleForDisconnect(socket.user._id, io, applyBattleRating); }
      catch (error) { console.error('Battle disconnect handling failed:', error); }
    });
  });
}
