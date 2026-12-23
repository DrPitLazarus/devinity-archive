import { r as json } from "../../../../chunks/exports.js";
import { t as autocompletePlayers } from "../../../../chunks/players.js";
import { r as isDbConfigured } from "../../../../chunks/db.js";
// src/routes/api/search/+server.ts
var GET = async ({ url }) => {
	if (!isDbConfigured()) return json([]);
	const q = url.searchParams.get("q") ?? "";
	if (q.trim().length < 2) return json([]);
	try {
		const results = await autocompletePlayers(q, 8);
		return json(results, { headers: { "Cache-Control": "public, max-age=60" } });
	} catch {
		return json([], { status: 500 });
	}
};
export { GET };

//# sourceMappingURL=_server.ts.js.map