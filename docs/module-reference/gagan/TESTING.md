# Verification checklist

Run from the integrated `backend/` directory after merging.

1. `npm install`
2. `npm run dev`
3. `GET /api/health` should still return the integrated app health response.
4. `POST /api/auth/register` with a unique name/username/email/password should return HTTP 201,
   a JWT and a user object without `passwordHash`.
5. Repeat the same registration: expect HTTP 409.
6. `POST /api/auth/login` with correct credentials should return HTTP 200 and a JWT.
7. Login with a wrong password: expect HTTP 401.
8. `GET /api/auth/me` without a token: expect HTTP 401.
9. `GET /api/auth/me` with `Authorization: Bearer <token>`: expect HTTP 200.
10. `PATCH /api/users/profile` with editable fields and token: expect HTTP 200.
11. Try to update `rating`, `wins`, `email` or `passwordHash`: these must not be changed.
12. `GET /api/users/<username>` should return public profile data without private fields.

Do not expose MongoDB credentials or JWT secrets in screenshots, logs or Git commits.
