import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ratingBefore: { type: Number, default: 1000 },
  ratingAfter: { type: Number, default: null },
  submission: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', default: null }
}, { _id: false });

const battleSchema = new mongoose.Schema({
  players: { type: [playerSchema], default: [] },
  problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  status: { type: String, enum: ['queued', 'active', 'completed', 'cancelled'], default: 'queued', index: true },
  durationSeconds: { type: Number, default: 1200 },
  startedAt: { type: Date, default: null },
  endsAt: { type: Date, default: null },
  winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  resultReason: { type: String, default: '' },
  ratingAppliedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

export const Battle = mongoose.models.Battle || mongoose.model('Battle', battleSchema);
