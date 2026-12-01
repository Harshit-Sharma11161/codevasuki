import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { Contest } from '../src/models/Contest.js';
await connectDB();
const now = new Date();
await Contest.deleteMany({ slug: { $in: ['codevasuki-weekly-challenge', 'codevasuki-practice-sprint'] } });
await Contest.insertMany([
  { title: 'CodeVasuki Weekly Challenge', slug: 'codevasuki-weekly-challenge', description: 'A timed set of algorithmic problems for the community.', startsAt: new Date(now.getTime() + 24*60*60*1000), endsAt: new Date(now.getTime() + 26*60*60*1000), status: 'upcoming', isPublished: true },
  { title: 'CodeVasuki Practice Sprint', slug: 'codevasuki-practice-sprint', description: 'An open practice event. Add problems from the admin workflow before publishing.', startsAt: new Date(now.getTime() - 60*60*1000), endsAt: new Date(now.getTime() + 6*60*60*1000), status: 'live', isPublished: true }
]);
console.log('Sample contests seeded.');
await mongoose.disconnect();
