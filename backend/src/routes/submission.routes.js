import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/auth.js';
import { Problem } from '../models/Problem.js';
import { Submission } from '../models/Submission.js';
import { User } from '../models/User.js';
import { evaluateAgainstProblem } from '../services/judge0.engine.js';
import { ok, fail } from '../utils/response.js';

const router = Router();
router.use(requireAuth);
const languageNames = { cpp: 'C++', java: 'Java', python: 'Python' };

router.post('/', async (req, res, next) => {
  let submission;
  try {
    const { problemId, language, sourceCode } = req.body || {};
    if (!mongoose.isValidObjectId(problemId) || !Object.hasOwn(languageNames, language) || typeof sourceCode !== 'string' || !sourceCode.trim()) {
      return fail(res, 'Valid problemId, supported language and sourceCode are required', 400, 'VALIDATION_ERROR');
    }
    const problem = await Problem.findOne({ _id: problemId, isPublished: true }).select('+hiddenTests');
    if (!problem) return fail(res, 'Problem not found', 404, 'NOT_FOUND');
    const tests = [...problem.sampleTests, ...problem.hiddenTests];
    if (!tests.length) return fail(res, 'Problem has no configured test cases', 422, 'NO_TEST_CASES');

    submission = await Submission.create({ user: req.user.id, problem: problem.id, language, sourceCode, status: 'processing', totalTests: tests.length });
    const evaluation = await evaluateAgainstProblem({ sourceCode, language, problem });
    const { passedTests, totalTests, verdict } = evaluation;
    submission.status = 'completed';
    submission.verdict = verdict;
    submission.passedTests = passedTests;
    submission.executionTimeMs = evaluation.executionTimeMs;
    submission.memoryKb = evaluation.memoryKb;
    submission.judgeToken = evaluation.judgeToken || '';
    await submission.save();

    if (submission.verdict === 'Accepted') {
      const alreadySolved = await Submission.exists({ user: req.user.id, problem: problem.id, verdict: 'Accepted', _id: { $ne: submission.id } });
      if (!alreadySolved) await User.updateOne({ _id: req.user.id }, { $inc: { problemsSolved: 1 } });
    }
    return ok(res, { submission: {
      id: submission.id, problem: problem.id, language, verdict: submission.verdict,
      status: submission.status, passedTests, totalTests: tests.length,
      executionTimeMs: submission.executionTimeMs, memoryKb: submission.memoryKb,
      stdout: evaluation.stdout ?? '', stderr: evaluation.stderr ?? '',
      compileOutput: evaluation.compileOutput ?? ''
    } }, 'Submission evaluated', 201);
  } catch (e) {
    if (submission) {
      submission.status = 'failed'; submission.verdict = 'Judge Service Error';
      await submission.save().catch(() => {});
    }
    next(e);
  }
});

router.get('/history', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const [submissions, total] = await Promise.all([
      Submission.find({ user: req.user.id }).populate('problem', 'title difficulty slug').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('-sourceCode'),
      Submission.countDocuments({ user: req.user.id })
    ]);
    ok(res, { submissions, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (e) { next(e); }
});

router.get('/problem/:problemId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.problemId)) return fail(res, 'Invalid problem ID', 400, 'VALIDATION_ERROR');
    const submissions = await Submission.find({ user: req.user.id, problem: req.params.problemId }).sort({ createdAt: -1 }).limit(100).select('-sourceCode');
    ok(res, { submissions });
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 'Invalid submission ID', 400, 'VALIDATION_ERROR');
    const submission = await Submission.findOne({ _id: req.params.id, user: req.user.id }).populate('problem', 'title difficulty slug').select('-sourceCode');
    if (!submission) return fail(res, 'Submission not found', 404, 'NOT_FOUND');
    ok(res, { submission });
  } catch (e) { next(e); }
});
export default router;
