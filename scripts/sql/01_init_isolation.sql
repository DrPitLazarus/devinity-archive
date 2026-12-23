-- Devinity Archive — PostgreSQL 18 Isolation Setup
-- Run ONCE as a Postgres superuser/admin (e.g. via psql in your Coolify Postgres container).
-- Replace the two CHANGE_ME passwords before running!

-- 1. Dedicated database (Postgres strictly blocks cross-database queries by default)
CREATE DATABASE devinity_archive
    ENCODING 'UTF8'
    LOCALE_PROVIDER 'builtin'
    BUILTIN_LOCALE 'C.UTF-8'
    TEMPLATE template0;

-- 2. Dedicated roles:
--    - devinity_importer: used ONLY for the one-off import (lock or rotate afterwards)
--    - devinity_reader:   used by the live SvelteKit app (100% read-only)
CREATE ROLE devinity_importer WITH LOGIN PASSWORD 'CHANGE_ME_IMPORT' CONNECTION LIMIT 4;
CREATE ROLE devinity_reader   WITH LOGIN PASSWORD 'CHANGE_ME_READ'   CONNECTION LIMIT 6;

-- 3. Lock down database access
REVOKE ALL ON DATABASE devinity_archive FROM PUBLIC;
GRANT ALL PRIVILEGES ON DATABASE devinity_archive TO devinity_importer;
GRANT CONNECT ON DATABASE devinity_archive TO devinity_reader;

-- Block devinity_reader from connecting to your OTHER project database(s):
-- (Uncomment and replace your_other_db with each database you want isolated!)
-- REVOKE CONNECT ON DATABASE your_other_db FROM devinity_reader;

-- 4. Guardrails so archive queries can never starve your other project on the shared VPS
ALTER ROLE devinity_reader SET default_transaction_read_only = on;
ALTER ROLE devinity_reader SET statement_timeout = '5s';
ALTER ROLE devinity_reader SET idle_in_transaction_session_timeout = '10s';
ALTER ROLE devinity_reader SET work_mem = '4MB';

-- 5. Connect to devinity_archive and create isolated schemas
\connect devinity_archive

-- PostgreSQL 15+ already restricts CREATE on public; revoke USAGE too for hygiene
REVOKE ALL ON SCHEMA public FROM PUBLIC;

CREATE SCHEMA IF NOT EXISTS flood        AUTHORIZATION devinity_importer;
CREATE SCHEMA IF NOT EXISTS battleroyale AUTHORIZATION devinity_importer;
CREATE SCHEMA IF NOT EXISTS xenforo      AUTHORIZATION devinity_importer;
CREATE SCHEMA IF NOT EXISTS dpl          AUTHORIZATION devinity_importer;
CREATE SCHEMA IF NOT EXISTS archive      AUTHORIZATION devinity_importer;

-- Fast trigram substring search for player nicknames & songs
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;
GRANT USAGE ON SCHEMA public TO devinity_reader;

-- Grant read-only SELECT access to devinity_reader for all current and future tables
DO $$
DECLARE
    s text;
BEGIN
    FOREACH s IN ARRAY ARRAY['flood', 'battleroyale', 'xenforo', 'dpl', 'archive'] LOOP
        EXECUTE format('GRANT USAGE ON SCHEMA %I TO devinity_reader', s);
        EXECUTE format('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO devinity_reader', s);
        EXECUTE format(
            'ALTER DEFAULT PRIVILEGES FOR ROLE devinity_importer IN SCHEMA %I GRANT SELECT ON TABLES TO devinity_reader',
            s
        );
    END LOOP;
END $$;

-- Tip: After running scripts/import_pg.py, optionally lock devinity_importer:
--   ALTER ROLE devinity_importer NOLOGIN;
