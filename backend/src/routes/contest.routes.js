import { Router } from 'express';
import mongoose from 'mongoose';
import { Contest } from '../models/Contest.js';
import { ContestParticipant } from '../models/ContestParticipant.js';
import { requireAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import { ok, fail } from '../utils/response.js';
import { Submission } from '../models/Submission.js';

const router = Router();
const statusAt = (contest, now = new Date()) => now < contest.startsAt ? 'upcoming' : now <= contest.endsAt ? 'live' : 'ended';
const contestLookup = identifier => mongoose.isValidObjectId(identifier)
  ? { $or: [{ _id: identifier }, { slug: identifier }] }
  : { slug: identifier };

router.get('/', async (req, res, next) => {
  try {
    const contests = await Contest.find({ isPublished: true }).populate('problems', 'title slug difficulty tags').sort({ startsAt: 1 }).lean();
    ok(res, { contests: contests.map(c => ({ ...c, status: statusAt(c) })) });
  } catch (e) { next(e); }
});
router.get('/:id/leaderboard', async (req, res, next) => {
  try {
    const contest = await Contest.findOne({ ...contestLookup(req.params.id), isPublished: true });
    if (!contest) return fail(res, 'Contest not found', 404, 'NOT_FOUND');
    const participants = await ContestParticipant.find({ contest: contest.id }).populate('user', 'username name university rating').lean();
    const problemIds = contest.problems.map(String);
    const rows = await Promise.all(participants.filter(p => p.user).map(async p => {
      const accepted = await Submission.distinct('problem', { user: p.user._id, problem: { $in: problemIds }, verdict: 'Accepted', createdAt: { $gte: contest.startsAt, $lte: contest.endsAt } });
      return { user: p.user, solved: accepted.length };
    }));
    rows.sort((a, b) => b.solved - a.solved || b.user.rating - a.user.rating);
    ok(res, { leaderboard: rows.map((r, i) => ({ rank: i + 1, ...r })) });
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const contest = await Contest.findOne({ ...contestLookup(req.params.id), isPublished: true }).populate('problems', 'title slug difficulty tags description inputFormat outputFormat sampleTests');
    if (!contest) return fail(res, 'Contest not found', 404, 'NOT_FOUND');
    const participantCount = await ContestParticipant.countDocuments({ contest: contest.id });
    ok(res, { contest: { ...contest.toObject(), status: statusAt(contest), participantCount } });
  } catch (e) { next(e); }
});
router.post('/:id/participate', requireAuth, async (req, res, next) => {
  try {
    const contest = await Contest.findOne({ ...contestLookup(req.params.id), isPublished: true });
    if (!contest) return fail(res, 'Contest not found', 404, 'NOT_FOUND');
    if (new Date() > contest.endsAt) return fail(res, 'Contest has ended', 409, 'CONTEST_ENDED');
    const participant = await ContestParticipant.findOneAndUpdate(
      { contest: contest.id, user: req.user.id },
      { $setOnInsert: { contest: contest.id, user: req.user.id } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    ok(res, { participant }, 'Participation confirmed', 201);
  } catch (e) { if (e.code === 11000) return fail(res, 'Already registered', 409, 'ALREADY_REGISTERED'); next(e); }
});
router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { title, slug, description = '', startsAt, endsAt, problems = [], isPublished = true } = req.body || {};
    if (!title || !slug || !startsAt || !endsAt || new Date(endsAt) <= new Date(startsAt) || !Array.isArray(problems)) return fail(res, 'Valid title, slug, startsAt, endsAt and problems are required', 400, 'VALIDATION_ERROR');
    const contest = await Contest.create({ title, slug: String(slug).toLowerCase().trim(), description, startsAt, endsAt, problems, isPublished });
    ok(res, { contest }, 'Contest created', 201);
  } catch (e) { if (e.code === 11000) return fail(res, 'Contest slug already exists', 409, 'DUPLICATE_SLUG'); next(e); }
});
router.patch('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 'Invalid contest ID', 400, 'VALIDATION_ERROR');
    const allowed = ['title','description','slug','startsAt','endsAt','problems','isPublished'];
    const update = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)));
    if (!Object.keys(update).length) return fail(res, 'No editable fields supplied', 400, 'VALIDATION_ERROR');
    const current = await Contest.findById(req.params.id);
    if (!current) return fail(res, 'Contest not found', 404, 'NOT_FOUND');
    const start = new Date(update.startsAt ?? current.startsAt), end = new Date(update.endsAt ?? current.endsAt);
    if (end <= start) return fail(res, 'endsAt must be later than startsAt', 400, 'VALIDATION_ERROR');
    const contest = await Contest.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true });
    ok(res, { contest }, 'Contest updated');
  } catch (e) { if (e.code === 11000) return fail(res, 'Contest slug already exists', 409, 'DUPLICATE_SLUG'); next(e); }
});
router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const contest = await Contest.findByIdAndUpdate(req.params.id, { isPublished: false }, { new: true });
    if (!contest) return fail(res, 'Contest not found', 404, 'NOT_FOUND');
    ok(res, { contest }, 'Contest unpublished');
  } catch (e) { next(e); }
});
export default router;
