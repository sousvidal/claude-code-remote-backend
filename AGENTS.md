# Project Notes

## Architecture
- React Router v7 (framework mode, SSR) with Vite
- Prisma 7 ORM with PostgreSQL (`generated/prisma/client.ts` output)
- Better Auth for authentication (email/password + mandatory TOTP 2FA)
- Tailwind CSS v4 + shadcn/ui components in `app/components/ui/`

## Key Patterns
- `.server.ts` suffix on files with secrets/DB access (never bundled for client)
- `auth-client.ts` (no `.server` suffix) is the client-side auth module
- Session helpers in `session.server.ts`: `requireSession`, `requireSessionWith2FA`, `redirectIfAuthenticated`
- Routes registered in `app/routes.ts` (not file-system routing)
- Prisma generated client at `generated/prisma/client.ts` — Vite resolve alias in `vite.config.ts` maps relative imports

## Gotchas
- Prisma 7 outputs to `generated/prisma/` (not `node_modules`). The relative import `../../generated/prisma/client` from `app/lib/` needs a Vite resolve alias to work in SSR builds.
- Prisma 7 requires a driver adapter: `new PrismaClient({ adapter: new PrismaPg({ connectionString }) })` — empty constructor is invalid.
- Better Auth CLI (`npx auth generate`) needs a running PostgreSQL and can't resolve Prisma adapter imports via jiti — use direct `pg` Pool connection temporarily if regenerating schema.
- `@better-auth/prisma-adapter` must be installed as a separate package alongside `better-auth`.

## User Preferences
- No docs unless requested
- No tests unless requested
- No Docker unless requested
- No git commits unless requested
- Use shadcn + Tailwind for all UI
- Never use `any` type
