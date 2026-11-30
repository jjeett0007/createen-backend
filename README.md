# express-clean-arch

A Clean Architecture Express API in TypeScript, using Prisma + PostgreSQL (with an in-memory repository for zero-setup dev and tests). Dependencies point
inward: `presentation` and `infrastructure` depend on `application`,
which depends on `domain`. `domain` depends on nothing.

## Layers

- **domain/** — entities, repository interfaces, domain errors. No
  framework or DB imports allowed here.
- **application/** — use cases (one business operation each), DTOs,
  and port interfaces (`IEmailService`, `IHashService`) that
  infrastructure implements.
- **infrastructure/** — concrete implementations: Prisma/PostgreSQL
  repository, in-memory repository, email/hash services, env config.
- **presentation/** — Express controllers, routes, middlewares
  (validation, auth, error handling), Zod validators.
- **shared/** — logger, async handler, HTTP status constants, Express
  type augmentation.
- **container/di-container.ts** — the composition root. The only file
  that wires concrete infrastructure classes into use cases and
  controllers. Swap `DB_DRIVER=memory|postgres` in `.env` and nothing
  else in the codebase changes.

## Getting started

```bash
cp .env.example .env
npm install          # also runs `prisma generate`
npm run dev
```

By default `DB_DRIVER=memory`, so the API runs immediately with zero
database setup (data resets on restart).

### Using PostgreSQL (Prisma)

1. Start a Postgres instance (or `docker compose up db`).
2. In `.env` set `DB_DRIVER=postgres` and `DATABASE_URL=postgresql://...`.
3. Apply migrations and run:

```bash
npm run prisma:deploy    # applies prisma/migrations (use prisma:migrate in dev)
npm run dev
```

The rest of the app is unaffected because it only ever depends on
`IUserRepository`.

## Endpoints (base path `/api/v1`)

| Method | Path         | Description       |
|--------|--------------|--------------------|
| GET    | /health      | Health check       |
| POST   | /users       | Create a user      |
| GET    | /users       | List users by tenant (`?tenantId=`) |
| GET    | /users/:id   | Get a user         |
| PATCH  | /users/:id   | Update a user      |
| DELETE | /users/:id   | Delete a user       |

## Scripts

- `npm run dev` — run with ts-node + nodemon, path aliases resolved
- `npm run build` — compile to `dist/`
- `npm start` — run compiled build
- `npm test` — run Jest unit tests
- `npm run prisma:generate` — regenerate the Prisma client
- `npm run prisma:migrate` — create/apply a dev migration after editing `prisma/schema.prisma`
- `npm run prisma:deploy` — apply existing migrations (CI/production)
- `npm run prisma:studio` — browse data in Prisma Studio

## Adding a new resource

1. `domain/entities/Thing.entity.ts` + `domain/repositories/IThingRepository.ts`
2. `application/use-cases/thing/*.usecase.ts` + DTOs
3. Add the model to `prisma/schema.prisma`, run `npm run prisma:migrate`, and add
   `infrastructure/database/prisma/repositories/PrismaThingRepository.ts`
   implementing the interface
4. `presentation/controllers/thing.controller.ts` + routes + Zod validator
5. Wire it all up in `container/di-container.ts`

## Docker

```bash
docker compose up --build
```

Starts PostgreSQL 16 and the API (`DB_DRIVER=postgres`). The API container
runs `prisma migrate deploy` on startup before serving traffic.
