# Rugiet Team Project Tracker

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
- **Form Handling**: The client uses `react-hook-form` for all forms and `react-toastify` for toast notifications.
- **Routing**: React Router handles client routing with redirects based on session state. The server mounts all routes under `/api`.
- **Environment Variables**: A root `.env` file is used for shared configuration (`SERVER_PORT`, `CLIENT_PORT`, etc.), with optional package-specific `.env` files.
- **User Management**: Admins can view all Member users. Full user CRUD is a potential future enhancement.
