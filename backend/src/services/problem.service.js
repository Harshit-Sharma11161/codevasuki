import { Problem } from '../models/Problem.js';

export async function listProblems({ search, difficulty, tag, page = 1, limit = 20 }) {
  const filter = { isPublished: true };
  if (difficulty) filter.difficulty = difficulty;
  if (tag) filter.tags = tag;
  if (search) filter.$or = [
    { title: { $regex: escapeRegex(search), $options: 'i' } },
    { description: { $regex: escapeRegex(search), $options: 'i' } },
    { tags: { $regex: escapeRegex(search), $options: 'i' } }
  ];
  const [items, total] = await Promise.all([
    Problem.find(filter).select('-hiddenTests').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Problem.countDocuments(filter)
  ]);
  return { problems: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}
function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
