# Rishabh — Frontend Module

## Overview

This module contains the React frontend components for the CodeVasuki coding platform.

## Features

- User registration and login
- Authentication state management
- Protected dashboard and profile pages
- User profile management
- API communication using Axios
- React Router navigation
- Global styling and responsive layout

## Tech Stack

- React 18
- Vite 6
- React Router DOM
- Axios
- JavaScript
- CSS

## Project Structure

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── components/
    │   └── Layout.jsx
    ├── context/
    │   └── AuthContext.jsx
    ├── pages/
    │   ├── Auth.jsx
    │   ├── Dashboard.jsx
    │   ├── Home.jsx
    │   └── Profile.jsx
    ├── services/
    │   └── api.js
    ├── styles/
    │   └── global.css
    └── main.jsx
```

## Main Responsibilities

- `main.jsx`: Application entry point, routing and protected routes.
- `Layout.jsx`: Shared navigation, page layout and logout functionality.
- `AuthContext.jsx`: Login, registration, logout and session restoration.
- `Auth.jsx`: Login and registration forms.
- `Home.jsx`: Landing page.
- `Dashboard.jsx`: User dashboard and coding statistics.
- `Profile.jsx`: User profile viewing and editing.
- `api.js`: Axios configuration and authentication token handling.
- `global.css`: Global application styling.

## Run Locally

```bash
cd frontend
npm install
npm run dev
```

Build the project:

```bash
npm run build
```