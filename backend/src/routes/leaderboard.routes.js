import { Router } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { ok, fail } from '../utils/response.js';
const router = Router();
const fields = 'name username university rating wins losses draws problemsSolved totalBattles';

router.get('/global', async (req, res, next) => {
  try {
    const users = await User.find().select(fields).sort({ rating: -1, problemsSolved: -1, username: 1 }).limit(100).lean();
    ok(res, { users: users.map((u, i) => ({ ...u, rank: i + 1 })) });
  } catch (e) { next(e); }
});
router.get('/university', async (req, res, next) => {
  try {
    const university = String(req.query.university || '').trim();
    if (!university) return fail(res, 'university query is required', 400, 'VALIDATION_ERROR');
    const users = await User.find({ university: { $regex: `^${university.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } }).select(fields).sort({ rating: -1, problemsSolved: -1, username: 1 }).limit(100).lean();
    ok(res, { users: users.map((u, i) => ({ ...u, rank: i + 1 })) });
  } catch (e) { next(e); }
});
router.get('/:userId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) return fail(res, 'Invalid user ID', 400, 'VALIDATION_ERROR');
    const user = await User.findById(req.params.userId).select(fields).lean();
    if (!user) return fail(res, 'User not found', 404, 'NOT_FOUND');
    const rank = await User.countDocuments({ rating: { $gt: user.rating } }) + 1;
    ok(res, { user: { ...user, rank } });
  } catch (e) { next(e); }
});
export default router;
