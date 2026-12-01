# Shared Database Schema

Collections/models: `User`, `Problem`, `Submission`, `Battle`, `Contest`, `ContestParticipant`.

- User: identity, passwordHash (select:false), university/department, rating, solved count and battle statistics.
- Problem: title/slug/description, Easy/Medium/Hard difficulty, tags, constraints, formats, sampleTests, hiddenTests (select:false), supported languages, time/memory limits and publication flag.
- Submission: user/problem refs, source code, language, lifecycle status, verdict, passed/total tests, execution/memory metrics, Judge0 token and optional battle ref.
- Battle: two player subdocuments with rating snapshots/submission refs, assigned problem, active/completed state, timer timestamps, winner and `ratingAppliedAt`.
- Contest: title/slug, schedule, problem refs and publication state.
- ContestParticipant: contest/user refs, registration timestamp and unique compound index.

The shared model files under `backend/src/models` are authoritative. Do not copy separate model files from individual handoff archives over them.
