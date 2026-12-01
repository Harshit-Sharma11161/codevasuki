import mongoose from 'mongoose';
import { Battle } from '../models/Battle.js';
import { Problem } from '../models/Problem.js';
import { User } from '../models/User.js';

const queues = new Map();
const activeByUser = new Map();
const timers = new Map();
const room = id => `battle:${id}`;
const id = value => String(value?._id ?? value);
const rangeFor = rating => Number(process.env.MATCHMAKING_RATING_RANGE || 250);

export async function enqueuePlayer(user, io, applyBattleRating) {
  const userId = id(user);
  if (activeByUser.has(userId)) throw new Error('You are already in an active battle or queue');
  const rating = Number(user.rating || 1000);
  const now = Date.now();
  // Expire abandoned queue entries and release their user locks.
  for (const [candidateId, entry] of queues) {
    if (now - entry.joinedAt >= 120000) {
      queues.delete(candidateId);
      if (activeByUser.get(candidateId) === 'queued') activeByUser.delete(candidateId);
    }
  }
  let opponent = null;
  for (const [candidateId, entry] of queues) {
    if (candidateId !== userId && now - entry.joinedAt < 120000 && Math.abs(entry.rating - rating) <= Math.max(rangeFor(rating), rangeFor(entry.rating))) { opponent = { userId: candidateId, ...entry }; break; }
  }
  if (!opponent) {
    queues.set(userId, { userId, rating, username: user.username, joinedAt: now });
    activeByUser.set(userId, 'queued');
    return { queued: true };
  }
  // Reserve both users before the first await so simultaneous queue requests
  // cannot match either player a second time.
  queues.delete(opponent.userId);
  activeByUser.set(opponent.userId, 'matching');
  activeByUser.set(userId, 'matching');
  try {
    const [p1, p2] = await Promise.all([User.findById(opponent.userId).select('_id username rating'), User.findById(userId).select('_id username rating')]);
    if (!p1 || !p2) throw new Error('A matched player no longer exists');
    const problem = await Problem.aggregate([{ $match: { isPublished: true } }, { $sample: { size: 1 } }, { $project: { title: 1, slug: 1, difficulty: 1, description: 1, tags: 1, constraints: 1, inputFormat: 1, outputFormat: 1, sampleTests: 1, timeLimitMs: 1, memoryLimitKb: 1 } }]).then(x => x[0]);
    if (!problem) throw new Error('No published problems are available for battles');
    const durationSeconds = Math.max(60, Number(process.env.BATTLE_DURATION_SECONDS || 1200));
    const battle = await Battle.create({ players: [{ user: p1._id, ratingBefore: p1.rating }, { user: p2._id, ratingBefore: p2.rating }], problem: problem._id, status: 'active', durationSeconds, startedAt: new Date(), endsAt: new Date(Date.now() + durationSeconds * 1000) });
    activeByUser.set(id(p1), id(battle)); activeByUser.set(id(p2), id(battle));
  const payloadFor = (self, other) => ({ battleId: id(battle), opponent: { id: id(other), username: other.username, rating: other.rating }, problem, durationSeconds: battle.durationSeconds, endsAt: battle.endsAt });
  for (const socket of io.sockets.sockets.values()) {
    if (id(socket.user) === id(p1)) socket.emit('match:found', payloadFor(p1, p2));
    if (id(socket.user) === id(p2)) socket.emit('match:found', payloadFor(p2, p1));
  }
  io.to(room(battle.id)).emit('battle:started', { battleId: id(battle), endsAt: battle.endsAt, durationSeconds: battle.durationSeconds });
    startTimer(battle, io, applyBattleRating);
    return { queued: false, battleId: id(battle) };
  } catch (error) {
    activeByUser.delete(opponent.userId);
    activeByUser.delete(userId);
    throw error;
  }
}

export function leaveQueue(userId) { const key = id(userId); queues.delete(key); if (activeByUser.get(key) === 'queued') activeByUser.delete(key); }

export async function joinBattle(userId, battleId, socket) {
  if (!mongoose.isValidObjectId(battleId)) throw new Error('Invalid battle ID');
  const battle = await Battle.findOne({ _id: battleId, 'players.user': userId });
  if (!battle) throw new Error('Battle not found or access denied');
  socket.join(room(battleId));
  if (battle.status === 'active') {
    socket.emit('battle:started', { battleId: id(battle), endsAt: battle.endsAt, durationSeconds: battle.durationSeconds });
    socket.emit('battle:tick', { remainingSeconds: Math.max(0, Math.ceil((new Date(battle.endsAt).getTime() - Date.now()) / 1000)), endsAt: battle.endsAt });
  }
  return battle;
}

export async function recordBattleSubmission({ battleId, userId, submission, io, applyBattleRating }) {
  const battle = await Battle.findOneAndUpdate(
    { _id: battleId, status: 'active', players: { $elemMatch: { user: userId, submission: null } } },
    { $set: { 'players.$.submission': submission._id } },
    { new: true }
  );
  if (!battle) throw new Error('Active battle not found or a submission has already been recorded for this player');
  io.to(room(battleId)).emit('battle:opponent-submitted', { userId: id(userId), status: submission.verdict });
  if (submission.verdict === 'Accepted') return finishBattle(battle, userId, 'accepted_submission', io, applyBattleRating);
  return { finished: false };
}

async function finishBattle(battle, winnerId, reason, io, applyBattleRating) {
  const updated = await Battle.findOneAndUpdate({ _id: battle._id, status: 'active' }, { $set: { status: 'completed', winner: winnerId || null, resultReason: reason } }, { new: true });
  if (!updated) return { finished: false, reason: 'already_finished' };
  clearInterval(timers.get(id(updated))); timers.delete(id(updated));
  activeByUser.delete(id(updated.players[0].user)); activeByUser.delete(id(updated.players[1].user));
  let ratingResult = { applied: false, reason: 'rating_callback_not_configured' };
  if (typeof applyBattleRating === 'function') {
    try {
      ratingResult = await applyBattleRating(updated._id, winnerId || null);
    } catch (error) {
      // A rating transaction failure must not leave clients stuck in an
      // apparently active battle after the battle itself is already complete.
      console.error('Battle rating update failed:', error);
      ratingResult = { applied: false, reason: 'rating_update_failed' };
    }
  }
  const finalBattle = await Battle.findById(updated._id).populate('players.user', 'username rating').lean();
  io.to(room(updated._id)).emit('battle:finished', {
    battleId: id(updated),
    winnerId: winnerId ? id(winnerId) : null,
    reason,
    ratings: ratingResult.players || finalBattle.players.map(p => ({ userId: id(p.user), rating: p.user.rating })),
    ratingApplied: Boolean(ratingResult.applied)
  });
  return { finished: true, ratingResult };
}

function startTimer(battle, io, applyBattleRating) {
  const battleId = id(battle);
  const timer = setInterval(async () => {
    const remainingSeconds = Math.max(0, Math.ceil((new Date(battle.endsAt).getTime() - Date.now()) / 1000));
    io.to(room(battleId)).emit('battle:tick', { remainingSeconds, endsAt: battle.endsAt });
    if (remainingSeconds <= 0) {
      clearInterval(timer); timers.delete(battleId);
      try { await finishBattle(battle, null, 'time_expired', io, applyBattleRating); }
      catch (error) { console.error('Battle timeout resolution failed:', error); }
    }
  }, 1000);
  timers.set(battleId, timer);
}

export async function cancelBattleForDisconnect(userId, io, applyBattleRating) {
  const stillConnected = [...io.sockets.sockets.values()].some(socket => id(socket.user) === id(userId));
  if (stillConnected) return;
  const battleId = activeByUser.get(id(userId));
  if (!battleId || battleId === 'queued') { leaveQueue(userId); return; }
  const battle = await Battle.findOne({ _id: battleId, status: 'active' });
  if (!battle) return;
  const opponent = battle.players.find(p => id(p.user) !== id(userId));
  await finishBattle(battle, opponent?.user || null, 'opponent_disconnected', io, applyBattleRating);
}


// Rebuild process-local timers/locks after a backend restart. The database is
// the source of truth; clients can rejoin an active battle room after reconnecting.
export async function restoreActiveBattles(io, applyBattleRating) {
  const activeBattles = await Battle.find({ status: 'active' }).select('_id players endsAt durationSeconds');
  for (const battle of activeBattles) {
    for (const player of battle.players) activeByUser.set(id(player.user), id(battle));
    startTimer(battle, io, applyBattleRating);
  }
  return activeBattles.length;
}
