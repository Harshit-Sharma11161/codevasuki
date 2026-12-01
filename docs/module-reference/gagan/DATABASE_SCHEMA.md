# Shared CodeVasuki database schema

All model files use Mongoose and timestamps. Preserve these names/fields across modules.

- **User**: name, username (unique), email (unique), passwordHash (hidden by default),
  university, department, rating (1000), problemsSolved, totalBattles, wins, losses, draws.
- **Problem**: title, slug, description, difficulty (Easy/Medium), tags, constraints,
  inputFormat, outputFormat, sampleTests, hiddenTests (excluded by default), timeLimitMs,
  memoryLimitKb, isPublished.
- **Submission**: user, problem, language (cpp/java/python), sourceCode, status, verdict,
  executionTimeMs, memoryKb, passedTests, totalTests, judgeToken, battle.
- **Battle**: players[{user,ratingBefore,ratingAfter,submission}], problem, status,
  durationSeconds (1200), startedAt, endsAt, winner, resultReason, ratingAppliedAt.

ObjectId references are used. Battle rating updates must be server-side and idempotent; Gagan's
module does not apply ratings.
