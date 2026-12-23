import { env } from 'node:process';
import postgres from 'postgres';

let client: ReturnType<typeof postgres> | null = null;

/**
 * Shared lazy Postgres connection pool tuned for minimal VPS memory overhead
 * and read-only safety against a shared PostgreSQL 18 instance.
 */
export function getDb() {
	if (!client) {
		const url = env.DATABASE_URL;
		if (!url) {
			throw new Error('DATABASE_URL environment variable is not configured.');
		}
		client = postgres(url, {
			max: 4,
			idle_timeout: 20,
			max_lifetime: 300,
			connect_timeout: 5,
			fetch_types: false,
			prepare: true,
			onnotice: () => {}
		});
	}
	return client;
}

export function isDbConfigured(): boolean {
	return Boolean(env.DATABASE_URL);
}

export async function checkDbHealth(): Promise<{ ok: boolean; latencyMs?: number; error?: string }> {
	if (!env.DATABASE_URL) {
		return { ok: false, error: 'DATABASE_URL not set' };
	}
	const start = performance.now();
	try {
		const sql = getDb();
		await sql`SELECT 1`;
		return { ok: true, latencyMs: Math.round((performance.now() - start) * 10) / 10 };
	} catch (err) {
		return { ok: false, error: err instanceof Error ? err.message : 'Database connection error' };
	}
}
