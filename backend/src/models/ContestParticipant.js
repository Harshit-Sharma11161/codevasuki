import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  contest: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  registeredAt: { type: Date, default: Date.now }
}, { timestamps: true, versionKey: false });
schema.index({ contest: 1, user: 1 }, { unique: true });
export const ContestParticipant = mongoose.models.ContestParticipant || mongoose.model('ContestParticipant', schema);
