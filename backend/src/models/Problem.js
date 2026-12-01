import mongoose from 'mongoose';
const testCaseSchema = new mongoose.Schema({ input: { type: String, required: true }, output: { type: String, required: true } }, { _id: false });
const problemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  tags: { type: [String], default: [] }, constraints: { type: [String], default: [] },
  inputFormat: { type: String, default: '' }, outputFormat: { type: String, default: '' },
  sampleTests: { type: [testCaseSchema], default: [] },
  hiddenTests: { type: [testCaseSchema], default: [], select: false },
  supportedLanguages: { type: [String], enum: ['cpp', 'java', 'python'], default: ['cpp', 'java', 'python'] },
  timeLimitMs: { type: Number, default: 2000, min: 100 }, memoryLimitKb: { type: Number, default: 256000, min: 1024 },
  isPublished: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });
export const Problem = mongoose.models.Problem || mongoose.model('Problem', problemSchema);
