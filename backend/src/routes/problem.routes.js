import { Router } from 'express';
import mongoose from 'mongoose';
import { Problem } from '../models/Problem.js';
import { requireAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import { ok, fail } from '../utils/response.js';
import { listProblems } from '../services/problem.service.js';

const router = Router();
const difficulties = ['Easy', 'Medium', 'Hard'];
const testArray = value => Array.isArray(value) && value.every(t => typeof t.input === 'string' && typeof t.output === 'string');

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    if (req.query.difficulty && !difficulties.includes(req.query.difficulty)) return fail(res, 'Invalid difficulty', 400, 'VALIDATION_ERROR');
    ok(res, await listProblems({ search: String(req.query.search || '').trim(), difficulty: req.query.difficulty, tag: req.query.tag, page, limit }));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 'Invalid problem ID', 400, 'VALIDATION_ERROR');
    const problem = await Problem.findOne({ _id: req.params.id, isPublished: true }).select('-hiddenTests');
    if (!problem) return fail(res, 'Problem not found', 404, 'NOT_FOUND');
    ok(res, { problem });
  } catch (e) { next(e); }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!b.title || !b.slug || !b.description || !difficulties.includes(b.difficulty)) return fail(res, 'title, slug, description and valid difficulty are required', 400, 'VALIDATION_ERROR');
    if (b.sampleTests && !testArray(b.sampleTests)) return fail(res, 'sampleTests must contain input/output strings', 400, 'VALIDATION_ERROR');
    if (b.hiddenTests && !testArray(b.hiddenTests)) return fail(res, 'hiddenTests must contain input/output strings', 400, 'VALIDATION_ERROR');
    const problem = await Problem.create({ ...b, slug: String(b.slug).toLowerCase().trim() });
    ok(res, { problem: await Problem.findById(problem.id).select('-hiddenTests') }, 'Problem created', 201);
  } catch (e) { if (e.code === 11000) return fail(res, 'Problem slug already exists', 409, 'DUPLICATE_SLUG'); next(e); }
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 'Invalid problem ID', 400, 'VALIDATION_ERROR');
    const allowed = ['title','slug','description','difficulty','tags','constraints','inputFormat','outputFormat','sampleTests','hiddenTests','supportedLanguages','timeLimitMs','memoryLimitKb','isPublished'];
    const update = Object.fromEntries(Object.entries(req.body || {}).filter(([k]) => allowed.includes(k)));
    if (!Object.keys(update).length) return fail(res, 'No editable fields supplied', 400, 'VALIDATION_ERROR');
    if (update.difficulty && !difficulties.includes(update.difficulty)) return fail(res, 'Invalid difficulty', 400, 'VALIDATION_ERROR');
    for (const key of ['sampleTests','hiddenTests']) if (update[key] && !testArray(update[key])) return fail(res, `${key} must contain input/output strings`, 400, 'VALIDATION_ERROR');
    if (update.slug) update.slug = String(update.slug).toLowerCase().trim();
    const problem = await Problem.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true }).select('-hiddenTests');
    if (!problem) return fail(res, 'Problem not found', 404, 'NOT_FOUND');
    ok(res, { problem }, 'Problem updated');
  } catch (e) { if (e.code === 11000) return fail(res, 'Problem slug already exists', 409, 'DUPLICATE_SLUG'); next(e); }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 'Invalid problem ID', 400, 'VALIDATION_ERROR');
    const problem = await Problem.findByIdAndUpdate(req.params.id, { isPublished: false }, { new: true }).select('-hiddenTests');
    if (!problem) return fail(res, 'Problem not found', 404, 'NOT_FOUND');
    ok(res, { problem }, 'Problem unpublished');
  } catch (e) { next(e); }
});
export default router;
