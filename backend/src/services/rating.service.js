import mongoose from 'mongoose';
import { Battle } from '../models/Battle.js';
import { User } from '../models/User.js';

const K_FACTOR = Number(process.env.ELO_K_FACTOR || 32);
const expected = (a, b) => 1 / (1 + 10 ** ((b - a) / 400));

/**
 * Apply a completed battle exactly once. Call from Harshit's server-side
 * winner-resolution flow after the Battle has a final status and winner.
 * Requires MongoDB replica-set transactions (Atlas supports this).
 */
export async function applyBattleRating(battleId, winnerId = null) {
  if (!mongoose.isValidObjectId(battleId)) throw new Error('Invalid battle ID');
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const battle = await Battle.findOneAndUpdate(
        { _id: battleId, status: 'completed', ratingAppliedAt: null },
        { $set: { ratingAppliedAt: new Date() } },
        { new: true, session }
      );
      if (!battle) { result = { applied: false, reason: 'already_applied_or_not_completed' }; return; }
      if (!Array.isArray(battle.players) || battle.players.length !== 2) throw new Error('Battle must contain exactly two players');
      const [p1, p2] = battle.players;
      const users = await User.find({ _id: { $in: [p1.user, p2.user] } }).session(session);
      if (users.length !== 2) throw new Error('Both battle users must exist');
      const u1 = users.find(u => String(u._id) === String(p1.user));
      const u2 = users.find(u => String(u._id) === String(p2.user));
      const r1 = u1.rating, r2 = u2.rating;
      const score1 = winnerId == null ? 0.5 : String(winnerId) === String(u1._id) ? 1 : 0;
      const score2 = 1 - score1;
      const n1 = Math.max(0, Math.round(r1 + K_FACTOR * (score1 - expected(r1, r2))));
      const n2 = Math.max(0, Math.round(r2 + K_FACTOR * (score2 - expected(r2, r1))));
      u1.rating = n1; u2.rating = n2;
      u1.totalBattles += 1; u2.totalBattles += 1;
      if (score1 === 1) { u1.wins += 1; u2.losses += 1; }
      else if (score2 === 1) { u2.wins += 1; u1.losses += 1; }
      else { u1.draws += 1; u2.draws += 1; }
      await Promise.all([u1.save({ session }), u2.save({ session })]);
      battle.players[0].ratingBefore = r1; battle.players[0].ratingAfter = n1;
      battle.players[1].ratingBefore = r2; battle.players[1].ratingAfter = n2;
      await battle.save({ session });
      result = { applied: true, players: [{ userId: String(u1._id), ratingBefore: r1, ratingAfter: n1 }, { userId: String(u2._id), ratingBefore: r2, ratingAfter: n2 }] };
    });
    return result;
  } finally { await session.endSession(); }
}
