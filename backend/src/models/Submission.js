import mongoose from 'mongoose';
const submissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true, index: true },
  language: { type: String, enum: ['cpp', 'java', 'python'], required: true },
  sourceCode: { type: String, required: true },
  status: { type: String, enum: ['pending', 'processing', 'running', 'completed', 'failed'], default: 'pending' },
  verdict: { type: String, default: '' }, executionTimeMs: { type: Number, default: null },
  memoryKb: { type: Number, default: null }, passedTests: { type: Number, default: 0 },
  totalTests: { type: Number, default: 0 }, judgeToken: { type: String, default: '' },
  battle: { type: mongoose.Schema.Types.ObjectId, ref: 'Battle', default: null }
}, { timestamps: true, versionKey: false });
export const Submission = mongoose.models.Submission || mongoose.model('Submission', submissionSchema);
