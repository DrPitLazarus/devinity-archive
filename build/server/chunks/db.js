import { env } from "node:process";
import postgres from "postgres";
// src/lib/server/db/index.ts
var client = null;
/**
* Shared lazy Postgres connection pool tuned for minimal VPS memory overhead
* and read-only safety against a shared PostgreSQL 18 instance.
*/
function getDb() {
	if (!client) {
		const url = env.DATABASE_URL;
		if (!url) throw new Error("DATABASE_URL environment variable is not configured.");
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
function isDbConfigured() {
	return Boolean(env.DATABASE_URL);
}
async function checkDbHealth() {
	if (!env.DATABASE_URL) return {
		ok: false,
		error: "DATABASE_URL not set"
	};
	const start = performance.now();
	try {
		await getDb()`SELECT 1`;
		return {
			ok: true,
			latencyMs: Math.round((performance.now() - start) * 10) / 10
		};
	} catch (err) {
		return {
			ok: false,
			error: err instanceof Error ? err.message : "Database connection error"
		};
	}
}
export { getDb as n, isDbConfigured as r, checkDbHealth as t };

//# sourceMappingURL=db.js.map