import { Router } from 'express';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/auth.js';
import { Battle } from '../models/Battle.js';
import { Problem } from '../models/Problem.js';
import { Submission } from '../models/Submission.js';
import { evaluateAgainstProblem } from '../services/judge0.engine.js';
import { recordBattleSubmission } from '../services/battle.engine.js';

const ok = (res, data, message = 'OK', status = 200) => res.status(status).json({ success: true, message, data });
const fail = (res, message, status = 400, code = 'BAD_REQUEST') => res.status(status).json({ success: false, message, error: { code } });

export function createBattleRouter({ io, applyBattleRating } = {}) {
  const battleRouter = Router();
  battleRouter.use(requireAuth);
  battleRouter.get('/:id', async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 'Invalid battle ID');
      const battle = await Battle.findOne({ _id: req.params.id, 'players.user': req.user.id }).populate('players.user', 'username rating').populate('problem', 'title slug difficulty description tags constraints inputFormat outputFormat sampleTests timeLimitMs memoryLimitKb');
      if (!battle) return fail(res, 'Battle not found', 404, 'NOT_FOUND');
      return ok(res, { battle });
    } catch (error) { next(error); }
  });
  battleRouter.post('/:id/submissions', async (req, res, next) => {
    let submission;
    try {
      const { language, sourceCode } = req.body || {};
      if (!mongoose.isValidObjectId(req.params.id) || !['cpp', 'java', 'python'].includes(language) || typeof sourceCode !== 'string' || !sourceCode.trim()) return fail(res, 'Valid battle ID, language and sourceCode are required');
      const battle = await Battle.findOne({ _id: req.params.id, status: 'active', 'players.user': req.user.id });
      if (!battle || new Date(battle.endsAt).getTime() <= Date.now()) return fail(res, 'Battle is not active', 409, 'BATTLE_NOT_ACTIVE');
      const player = battle.players.find(p => String(p.user) === String(req.user.id));
      if (player.submission) return fail(res, 'Submission already recorded for this battle', 409, 'ALREADY_SUBMITTED');
      const problem = await Problem.findById(battle.problem).select('+hiddenTests');
      if (!problem) return fail(res, 'Battle problem not found', 404, 'NOT_FOUND');
      submission = await Submission.create({ user: req.user.id, problem: problem.id, language, sourceCode, status: 'processing', battle: battle.id });
      const result = await evaluateAgainstProblem({ sourceCode, language, problem });
      Object.assign(submission, { status: 'completed', verdict: result.verdict, executionTimeMs: result.executionTimeMs, memoryKb: result.memoryKb, passedTests: result.passedTests, totalTests: result.totalTests, judgeToken: result.judgeToken });
      await submission.save();
      const battleResult = await recordBattleSubmission({ battleId: battle.id, userId: req.user.id, submission, io, applyBattleRating });
      return ok(res, { submission: { id: submission.id, verdict: submission.verdict, passedTests: result.passedTests, totalTests: result.totalTests, executionTimeMs: result.executionTimeMs, memoryKb: result.memoryKb, stdout: result.stdout, stderr: result.stderr, compileOutput: result.compileOutput }, battle: battleResult }, 'Battle submission evaluated', 201);
    } catch (error) {
      if (submission) { submission.status = 'failed'; submission.verdict = 'Judge Service Error'; await submission.save().catch(() => {}); }
      next(error);
    }
  });
  return battleRouter;
}
