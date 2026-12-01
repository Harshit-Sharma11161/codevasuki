# Harshit REST Contract

All routes are mounted at `/api/battles` on the existing Express app and require the existing JWT `requireAuth` middleware.

### GET /api/battles/:id
Returns `{ success:true, message:"OK", data:{ battle } }`. Only a participant can retrieve a battle. Public problem fields are populated; hidden tests and source code are not exposed.

### POST /api/battles/:id/submissions
Request: `{ "language":"cpp|java|python", "sourceCode":"..." }`.

Response includes submission ID, verdict, passed/total tests, execution time, memory, and compiler/runtime output. A first Accepted verdict finishes the battle. A non-Accepted verdict leaves the battle active. The client cannot submit a winner or rating.
