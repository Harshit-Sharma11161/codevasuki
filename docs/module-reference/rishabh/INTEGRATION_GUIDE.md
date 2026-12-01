# Frontend Integration Guide — Rishabh

## 1. Overview

The frontend is built using React and Vite. It communicates with the backend through Axios HTTP requests.

## 2. Environment Configuration

Create a `.env` file inside the `frontend/` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend uses this variable in `src/services/api.js`.

If the variable is not provided, the application falls back to:

```text
http://localhost:5000/api
```

Do not commit the actual `.env` file or private credentials.

## 3. Dependencies

The frontend uses:

- react
- react-dom
- react-router-dom
- axios
- @monaco-editor/react
- socket.io-client
- vite
- @vitejs/plugin-react

Install dependencies using:

```bash
npm install
```

## 4. API Integration

The Axios instance is configured in:

`src/services/api.js`

### Authentication endpoints used

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/auth/me` | Restore the current session |
| GET | `/users/profile` | Fetch the current user's profile |
| PATCH | `/users/profile` | Update profile information |

The frontend expects authentication responses to provide user and token data under `data.data`.

The token is stored in browser local storage using the key `cv_token`.

The user object is stored using `cv_user`.

For protected requests, the Axios request interceptor sends:

```text
Authorization: Bearer <token>
```

## 5. Authentication Flow

1. User submits the login or registration form.
2. AuthContext sends the request to the backend.
3. The returned token and user information are saved.
4. The user is redirected to `/dashboard`.
5. On page reload, the application checks the saved token.
6. It requests `/auth/me` to restore the session.
7. Invalid sessions are cleared.

## 6. Protected Routes

The following routes require authentication:

- `/dashboard`
- `/profile`
- `/battles`

Unauthenticated users are redirected to `/login`.

## 7. Profile Integration

The Profile page fetches user information using `/users/profile`.

Profile updates are sent through:

```text
PATCH /users/profile
```

The frontend sends:

```json
{
  "name": "Updated Name",
  "university": "GLA University",
  "department": "CSE"
}
```

Username and email are displayed as read-only fields.

## 8. Routing

The main routing configuration is maintained in `src/main.jsx`.

| Route | Page |
|---|---|
| `/` | Home |
| `/login` | Login |
| `/register` | Registration |
| `/dashboard` | Dashboard |
| `/profile` | Profile |
| `/problems` | Problems |
| `/problems/:id` | Problem detail |
| `/leaderboard` | Leaderboard |
| `/battles` | Battles |
| `/contests` | Contests |
| `/contests/:id` | Contest detail |

The problem, leaderboard, battle and contest pages are shared with the other frontend module contributors.

## 9. Integration Notes

- Keep a single shared React application.
- Do not create a separate frontend entry point.
- Preserve the existing shared routes and styles.
- Coordinate API response formats with the backend team.
- Keep environment-specific configuration outside committed source files.