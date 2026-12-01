# Integration guide — Gagan Backend A

Do not replace the integrated repository's app/server with a second app. Merge the module files
into the existing backend and add only the following integration points.

## 1. Dependencies
Compare `backend/package.json` with the integrated backend and install missing packages:
`bcryptjs`, `jsonwebtoken`, `mongoose`, `dotenv`, `helmet`, `cors`, `express-rate-limit`.
Do not replace the shared package.json wholesale.

## 2. Database connection
In the existing backend startup, load dotenv before reading environment variables and connect once:

```js
import 'dotenv/config';
import { connectDB } from './config/db.js';

await connectDB();
```

Keep the team's existing startup ordering if Socket.IO needs the HTTP server; connect to MongoDB
before listening for requests.

## 3. Mount Gagan routes in existing app.js
```js
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
```

The integrated app should have one global JSON parser, one CORS configuration, one Helmet setup,
one rate limiter, one 404 handler and one error handler. Avoid adding duplicates.

## 4. Shared models
Use exactly one model per collection. If Dhiru/Harshit already has any of these models, reconcile
the schema with `docs/DATABASE_SCHEMA.md` rather than registering another model name/schema.
`mongoose.models.X || mongoose.model(...)` prevents OverwriteModelError during hot reload.

## 5. Authentication contract
- Register: `POST /api/auth/register`
- Login: `POST /api/auth/login`
- Current user: `GET /api/auth/me`
- Profile read: `GET /api/users/profile`
- Profile update: `PATCH /api/users/profile`
- Public user: `GET /api/users/:username`

Register body:
```json
{"name":"Gagan","username":"gagan_21","email":"gagan@example.com","password":"StrongPass123","university":"GLA University","department":"CSE"}
```
Login body:
```json
{"email":"gagan@example.com","password":"StrongPass123"}
```
Profile update body (only these fields are editable):
```json
{"name":"Gagan Saini","university":"GLA University","department":"CSE"}
```
The token is returned as `data.token`. Send it on protected requests as
`Authorization: Bearer <token>`. Password hashes are never returned by APIs.
