# KingHub

KingHub is a full-stack social entertainment platform where users can discover movies, track games, master courses, and connect with people who share their interests — all in one premium digital lounge.

## Run & Operate

- **Frontend** (`artifacts/kinghub`): React + Vite app served at `/`
- **API Server** (`artifacts/api-server`): Express 5 + TypeScript REST API served at `/api`
- Both workflows are managed by Replit and start automatically.

## Architecture

- **Monorepo**: pnpm workspaces
- **Frontend**: React 18, Vite, TanStack Query, Wouter, Tailwind CSS v4, shadcn/ui, Framer Motion
- **Backend**: Express 5, TypeScript, Drizzle ORM
- **Database**: PostgreSQL (Replit-managed)
- **Auth**: JWT tokens stored in `localStorage` under key `kinghub_token`
- **AI Chatbot**: Keyword-based response engine (no external API key required)

## Key Packages

| Package | Purpose |
|---|---|
| `@workspace/api-client-react` | Orval-generated TanStack Query hooks |
| `@workspace/api-zod` | Orval-generated Zod validation schemas |
| `@workspace/db` | Drizzle schema + DB client |
| `@workspace/api-spec` | OpenAPI spec source of truth |

## Accounts (Dev Seed)

| Role | Username | Email | Password |
|---|---|---|---|
| Admin | admin | admin@kinghub.com | admin123 |
| User | alexrivera | alex@kinghub.com | password123 |
| User | priyasharma | priya@kinghub.com | password123 |
| User | kaviyarasu | kavi@kinghub.com | password123 |

## Admin Access

Navigate to `/admin` after logging in as `admin`. The first registered user (id=1) or username `admin` gets admin privileges.

## User preferences

- Brand colors: primary `#6C63FF` (violet), accent `#00D4FF` (cyan), dark bg `#121212`
- Design aesthetic: Futuristic Dark-Mode Lounge with glassmorphism cards and neon glow accents
- Auth strategy: Local JWT (bcryptjs + jsonwebtoken) — user-described email/password flow
- No `format: email` in OpenAPI spec (breaks Orval + Zod v3 codegen)
