import { r as json } from "../../../../chunks/exports.js";
import { t as checkDbHealth } from "../../../../chunks/db.js";
// src/routes/api/health/+server.ts
var GET = async () => {
	const db = await checkDbHealth();
	const rssMb = Math.round(process.memoryUsage().rss / 1024 / 1024 * 10) / 10;
	const status = db.ok ? 200 : 503;
	return json({
		status: db.ok ? "ok" : "degraded",
		db,
		uptimeSec: Math.round(process.uptime()),
		rssMb
	}, { status });
};
export { GET };

//# sourceMappingURL=_server.ts.js.map