# Rugiet Team Project Tracker

## Quickstart

Install dependencies from the repository root. I used Turbopack to manage multiple apps in one repository, so a single command should install everything:

```bash
yarn
```

Make sure you're using Node 22. If you're using `nvm`, you can run this from the repository root:

```bash
nvm use
```

**IMPORTANT**: Modify the `DATABASE_URL` variable in `/apps/server/.env` so that you can connect to your local Postgresql DB.

Run both the client and the server by running these commands from the repository root, in two separate windows:

```bash
yarn client dev
yarn server dev
```

Set up the DB by installing the schema

```bash
yarn server db:install
yarn server db:init
yarn server db:seed
```

> **Note:** The database install/uninstall scripts assume that `psql` and other Postgres binaries are available on your system `PATH`. If your Postgres installation is not on the `PATH`, you can override the binary locations by editing the scripts in `/apps/server/scripts/` as needed.

Navigate to the app at http://localhost:5173/ (unless you changed the port[s] in the root `/.env` file).

## ✅ Feature Checklist

The app fulfills the original requirements of the assignment, including most optional features:

- **Login Page** with simulated auth (upgraded to real session-based auth with roles: Admin, Member)
- **Dashboard Page** with project list, create/edit/delete, and filters (by owner, status, search)
- **Project Details Page** with task management (add/edit/delete, assign users, change status)
- **Users Page** with user list and role-based access
- **State Management** via Context + `useReducer`
- **Routing** with React Router
- **Styling** via Tailwind
- **Forms** with React Hook Form
- **Reusable Components** for Modal, Table, Input, Button, etc.
- **Sorting and Filtering** implemented in the frontend
- **Backend** (Express + PostgreSQL via Prisma) with all required endpoints
- **Bonus** features:
  - Drag-and-drop Kanban board (`react-beautiful-dnd`)
  - Save sort/filter/search state in URL params
  - Full TypeScript implementation
  - Real login with session persistence

## Database Scripts

To set up the local Postgres database using Homebrew defaults:

```bash
yarn workspace server db:install
```

To remove the database and user:

```bash
yarn workspace server db:uninstall
```

To push the current Prisma schema to the DB:

```bash
yarn workspace server db:push
```

To generate Prisma types:

```bash
yarn workspace server db:generate
```

To seed the database with default data:

```bash
yarn workspace server db:seed
```

## 🧱 Architectural Notes

- **Monorepo Layout**: This project uses a Yarn workspaces monorepo with separate `apps/client` and `apps/server` packages.
- **Type Sharing**: Prisma types are generated to the root (`node_modules/.prisma/client`) to allow import from both client and server.
- **Session Auth**: Session-based authentication is handled server-side via `express-session`, with login/logout endpoints under `/api/auth`.
- **CORS + Cookies**: CORS is configured to allow cross-origin requests with credentials (cookies) for session persistence.
- **Client-Side Auth**: The client uses a `SessionProvider` (React Context) to fetch and expose the logged-in user, with `login` and `logout` methods available from context.
- **Session Persistance**: A server restart (or even recompilation!) loses all session data and invalidates the current login.
- **Form Handling**: The client uses `react-hook-form` for all forms and `react-toastify` for toast notifications.
- **Routing**: React Router handles client routing with redirects based on session state. The server mounts all routes under `/api`.
- **Environment Variables**: A root `.env` file is used for shared configuration (`SERVER_PORT`, `CLIENT_PORT`, etc.), with optional package-specific `.env` files.
- **User Management**: Admins can view all Member users. Full user CRUD is a potential future enhancement.
- **Components**: While there are several components that are reusable (Modal, Input, Button), several were left out because there was not enough use to warrant making them (textarea, select).

## ⚠️ Prisma Notes

We **generate Prisma types to a shared output** in the monorepo root (`node_modules/.prisma/client`) so they are importable by both the client and server apps.

However, this breaks if attempted inside a `postinstall` script due to [Yarn workspace boundaries](https://yarnpkg.com/features/workspaces#what-workspaces-solve): workspace packages can't write outside their own directory. This causes issues during dependency installation.

✅ **Instead of using `postinstall`, always run:**

```bash
yarn workspace server db:generate
```

Or trigger it indirectly via:

```bash
yarn workspace server db:install
```

This avoids workspace violations and ensures Prisma types are up to date.

## 🔧 Things to Polish

1. Gate drop targets in drag-and-drop at the component level (instead of only validating in `onDragEnd`).
2. Clean up prop types for `useGenericTable` to avoid `never`/type assertion hacks.
3. Extract repeated PDP header/back button code into a reusable component.
4. Finalize `TasksTable` page implementation.
5. Remove `StrictMode` workaround for drag-and-drop if time allows (or replace with a library that supports it).
6. Improve accessibility for modals and drag-and-drop interactions.
