# Frontend Testing Guide — Rishabh

## 1. Installation

Run the following commands from the integrated repository:

```bash
cd frontend
npm install
```

## 2. Environment Setup

Create a local `.env` file:

```env
VITE_API_URL=http://localhost:5000/api
```

Ensure the backend is running at the configured URL.

## 3. Build Verification

Run:

```bash
npm run build
```

Expected result: Vite completes the production build without compilation errors.

## 4. Development Server

Run:

```bash
npm run dev
```

Open the local URL printed by Vite in your browser.

## 5. Manual Testing Checklist

### Home Page
- [ ] Home page loads successfully.
- [ ] Explore Problems navigation works.
- [ ] Create Account navigation works.

### Authentication
- [ ] Login page opens.
- [ ] Registration page opens.
- [ ] Valid login redirects to dashboard.
- [ ] Invalid login displays an error.
- [ ] Registration submits the required fields.
- [ ] Authentication errors are displayed.

### Session Management
- [ ] Refreshing the page restores a valid session.
- [ ] Invalid or expired sessions are cleared.
- [ ] Logout clears the saved session.
- [ ] Protected pages redirect unauthenticated users to login.

### Dashboard
- [ ] Dashboard displays the current user's name.
- [ ] User statistics are displayed.
- [ ] Profile navigation works.
- [ ] Problem library navigation works.

### Profile
- [ ] Profile information loads.
- [ ] Username and email remain read-only.
- [ ] Name can be updated.
- [ ] University can be updated.
- [ ] Department can be updated.
- [ ] Successful updates display a confirmation.
- [ ] Failed updates display an error.

### Shared Navigation
- [ ] Problems page opens.
- [ ] Leaderboard page opens.
- [ ] Contests page opens.
- [ ] Battle navigation is available to authenticated users.

## 6. Important Notes

- Backend APIs must be available for authentication and profile integration tests.
- Use test accounts instead of real user credentials.
- Do not expose authentication tokens or private environment variables.
- Manual testing should be performed after integrating with the latest shared backend.