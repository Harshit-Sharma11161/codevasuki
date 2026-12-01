# Integration notes

- Frontend routes are mounted inside the existing `BrowserRouter` and `Layout`; do not create another React app.
- All frontend API requests use `src/services/api.js` and its `cv_token` bearer token convention.
- Backend contest routes are mounted by the existing Express app and use the shared `{ success, message, data }` response envelope.
- Existing Problem and Submission models are reused; no duplicate user, problem or submission model was introduced.
- Hidden tests remain excluded from problem read responses.
- The battle page emits and listens for events in `docs/SOCKET_EVENTS.md`; the server still needs the battle engine implementation.
