#!/usr/bin/env node
/**
 * Lightweight Drizzle-style SQL migration runner using the already-installed `postgres` driver.
 * Usage:
 *   pnpm run db:migrate            # apply pending files in scripts/migrations/
 *   pnpm run db:status             # show applied vs pending migrations
 *   node scripts/migrate.mjs --dry-run
 *
 * Uses IMPORT_DATABASE_URL (preferred, owner/importer role) or DATABASE_URL.
 * Runs statements in autocommit mode so VACUUM / CREATE INDEX CONCURRENTLY work natively.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migrationsDir = path.join(__dirname, 'migrations');

const args = new Set(process.argv.slice(2));
const statusOnly = args.has('--status');
const dryRun = args.has('--dry-run');

/** Split a SQL file into top-level statements while respecting quotes, comments, and $$ dollar-quoting. */
function splitSqlStatements(source) {
	const stmts = [];
	let cur = '';
	let i = 0;
	const n = source.length;
	let inSingle = false;
	let inDouble = false;
	let dollarTag = null;

	while (i < n) {
		const ch = source[i];
		const next = source[i + 1];

		if (dollarTag) {
			if (source.startsWith(dollarTag, i)) {
				cur += dollarTag;
				i += dollarTag.length;
				dollarTag = null;
				continue;
			}
			cur += ch;
			i++;
			continue;
		}

		if (inSingle) {
			cur += ch;
			if (ch === "'" && next === "'") {
				cur += next;
				i += 2;
				continue;
			}
			if (ch === "'") inSingle = false;
			i++;
			continue;
		}

		if (inDouble) {
			cur += ch;
			if (ch === '"' && next === '"') {
				cur += next;
				i += 2;
				continue;
			}
			if (ch === '"') inDouble = false;
			i++;
			continue;
		}

		// Line comment
		if (ch === '-' && next === '-') {
			while (i < n && source[i] !== '\n') i++;
			continue;
		}

		// Block comment
		if (ch === '/' && next === '*') {
			i += 2;
			while (i < n && !(source[i] === '*' && source[i + 1] === '/')) i++;
			i += 2;
			continue;
		}

		// Dollar-quoted tag ($tag$ or $$)
		if (ch === '$') {
			const match = source.slice(i).match(/^\$[A-Za-z_][A-Za-z0-9_]*\$|^\$\$/);
			if (match) {
				dollarTag = match[0];
				cur += dollarTag;
				i += dollarTag.length;
				continue;
			}
		}

		if (ch === "'") {
			inSingle = true;
			cur += ch;
			i++;
			continue;
		}
		if (ch === '"') {
			inDouble = true;
			cur += ch;
			i++;
			continue;
		}

		if (ch === ';') {
			const trimmed = cur.trim();
			if (trimmed) stmts.push(trimmed);
			cur = '';
			i++;
			continue;
		}

		cur += ch;
		i++;
	}

	const tail = cur.trim();
	if (tail) stmts.push(tail);
	return stmts;
}

const files = fs.existsSync(migrationsDir)
	? fs
			.readdirSync(migrationsDir)
			.filter((f) => f.endsWith('.sql'))
			.sort()
	: [];

if (dryRun) {
	console.log(`Found ${files.length} migration file(s) in ${migrationsDir}:`);
	for (const f of files) {
		const stmts = splitSqlStatements(fs.readFileSync(path.join(migrationsDir, f), 'utf8'));
		console.log(`  - ${f} (${stmts.length} statement(s))`);
		for (const [idx, s] of stmts.entries()) {
			const preview = s.replace(/\s+/g, ' ').slice(0, 80);
			console.log(`      ${idx + 1}. ${preview}${s.length > 80 ? '…' : ''}`);
		}
	}
	process.exit(0);
}

const url = process.env.IMPORT_DATABASE_URL || process.env.DATABASE_URL;
if (!url) {
	console.error('Error: Set IMPORT_DATABASE_URL (recommended) or DATABASE_URL in app/.env or environment.');
	process.exit(1);
}

const sql = postgres(url, {
	max: 1,
	fetch_types: false,
	onnotice: () => {}
});

try {
	await sql`
		CREATE TABLE IF NOT EXISTS archive.schema_migrations (
			filename text PRIMARY KEY,
			applied_at timestamptz NOT NULL DEFAULT now()
		)
	`;

	const appliedRows = await sql`SELECT filename, applied_at FROM archive.schema_migrations ORDER BY filename`;
	const appliedMap = new Map(appliedRows.map((r) => [r.filename, r.applied_at]));

	if (statusOnly) {
		if (files.length === 0) {
			console.log('No migration files found.');
		} else {
			for (const f of files) {
				const at = appliedMap.get(f);
				console.log(at ? `  [applied] ${f}  (${new Date(at).toISOString()})` : `  [pending] ${f}`);
			}
		}
		process.exit(0);
	}

	let appliedCount = 0;
	for (const f of files) {
		if (appliedMap.has(f)) {
			console.log(`  [skip]    ${f}`);
			continue;
		}
		const content = fs.readFileSync(path.join(migrationsDir, f), 'utf8');
		const stmts = splitSqlStatements(content);
		const t0 = performance.now();
		console.log(`  [apply]   ${f} (${stmts.length} statements)...`);
		for (const stmt of stmts) {
			await sql.unsafe(stmt);
		}
		await sql`INSERT INTO archive.schema_migrations (filename) VALUES (${f})`;
		appliedCount++;
		console.log(`  [done]    ${f} (${Math.round(performance.now() - t0)} ms)`);
	}

	console.log(appliedCount === 0 ? 'All migrations already applied.' : `Applied ${appliedCount} migration(s).`);
} finally {
	await sql.end({ timeout: 2 });
}
