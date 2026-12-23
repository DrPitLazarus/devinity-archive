# Devinity Archive

Read-only historical archive of Devinity's Garry's Mod **Flood** and **Battle Royale** servers (2013–2024), built with **Node.js 26 LTS**, **SvelteKit**, **Tailwind CSS v4**, and **PostgreSQL 18**.

https://devinity-archive.drpitlazar.us

## 1. Set Up Isolated Database on Shared `postgres:18-alpine`

Run [01_init_isolation.sql](./scripts/sql/01_init_isolation.sql) **once** as a Postgres superuser after replacing the two `CHANGE_ME_*` passwords (and uncommenting `REVOKE CONNECT ON DATABASE your_other_db FROM devinity_reader;`):

```bash
psql -U postgres -f app/scripts/sql/01_init_isolation.sql
```

This creates:
- Database `devinity_archive` (hard boundary from other databases on the same server)
- Role `devinity_importer` (one-off import only)
- Role `devinity_reader` (`SELECT`-only, `default_transaction_read_only = on`, `work_mem = 4MB`, `statement_timeout = 5s`, `CONNECTION LIMIT 6`)
- Schemas: `flood`, `battleroyale`, `xenforo`, `dpl`, `archive`

## 2. Import the Archived MySQL `.sql` Files

Requires **Python 3.10+** and **`psql`** in `PATH` (zero extra Python dependencies). Reads directly from `Old/Devinity Database.zip` + `Old/*.sql`:

```bash
# Optional dry-run (no Postgres connection required):
python app/scripts/import_pg.py --dry-run

# Live import (use devinity_importer role; run via SSH tunnel or directly on VPS):
export IMPORT_DATABASE_URL="postgres://devinity_importer:PASSWORD@HOST:5432/devinity_archive"
python app/scripts/import_pg.py

# Verify row counts & DB size:
export DATABASE_URL="postgres://devinity_reader:PASSWORD@HOST:5432/devinity_archive"
python app/scripts/verify_db.py
```

Once verified, optionally lock the importer role (or keep it in `IMPORT_DATABASE_URL` when running incremental migrations):
```sql
ALTER ROLE devinity_importer NOLOGIN;
```

## 2b. Incremental SQL Migrations (`db:migrate`)

Future schema/summary upgrades live in `app/scripts/migrations/001_*.sql`, tracked in `archive.schema_migrations` (no Drizzle or extra dependencies required — uses the installed `postgres` driver):

```bash
cd app
pnpm db:status    # list applied vs pending migrations
pnpm db:migrate   # apply pending migrations (reads IMPORT_DATABASE_URL, falls back to DATABASE_URL)
```

*(Note: `DATABASE_URL` should remain the read-only `devinity_reader` role for the running app — set `IMPORT_DATABASE_URL` when migrating.)*

## 3. Local Development

```bash
cd app
cp .env.example .env   # fill in DATABASE_URL (and optional STEAM_API_KEY)
pnpm install
pnpm dev
```

## 4. Deploy to Coolify

### Option A: Prebuilt `deploy` branch via `pnpm deploy:push` (recommended for low-RAM VPS)
Builds locally and force-pushes only `build/`, `package.json`, `pnpm-lock.yaml`, and a runtime-only `Dockerfile` (from `Dockerfile.deploy`) to the `deploy` branch — no Docker Desktop required locally, and Coolify skips Vite/TS builds:
```bash
cd app
pnpm deploy:push
# Flags: --skip-build, --dry-run (env: DEPLOY_REMOTE, DEPLOY_BRANCH)
```
In Coolify:
- **Branch:** `deploy`
- **Base Directory:** `/` *(the `deploy` branch places `build/` and `Dockerfile` at its root)*
- **Build Pack:** `Dockerfile`
- **Port:** `3000`
- **Healthcheck path:** `/api/health`
- **Memory Limit:** `256m`
- **Environment variables:** `DATABASE_URL` (`devinity_reader`), `ORIGIN`, optional `STEAM_API_KEY`.

### Option B: Build directly on Coolify
- **Base Directory:** `/app`
- **Build Pack:** `Dockerfile`
- **Port:** `3000`
- **Healthcheck path:** `/api/health`
- **Environment variables:**
  - `DATABASE_URL=postgres://devinity_reader:...@<postgres-internal-host>:5432/devinity_archive`
  - `ORIGIN=https://your-archive-domain.example`
  - `STEAM_API_KEY=` *(optional; omit to run 100% offline)*
- **Memory Limit:** `256m` (runtime uses `NODE_OPTIONS="--max-old-space-size=160"` and `postgres.js` pool `max: 4`).
- Attach the app to the same internal Coolify Docker network as your `postgres:18-alpine` service so Postgres never needs a public port.

## Optional: Fill In Battle Royale Weapon Names Later

If you ever recover `battleroyale/config_weapons.sql`, update the seeded placeholders:

```sql
UPDATE battleroyale.config_weapons
SET name = 'AK-47', is_placeholder = false
WHERE id = 1;
```
