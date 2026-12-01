import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  slug: { type: String, required: true, unique: true, lowercase: true },
  startsAt: { type: Date, required: true }, endsAt: { type: Date, required: true },
  status: { type: String, enum: ['upcoming', 'live', 'ended'], default: 'upcoming' },
  problems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Problem' }],
  isPublished: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });
export const Contest = mongoose.models.Contest || mongoose.model('Contest', schema);
