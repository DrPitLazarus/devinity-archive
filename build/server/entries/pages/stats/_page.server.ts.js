import { t as setArchiveCache } from "../../../chunks/http.js";
import { r as isDbConfigured } from "../../../chunks/db.js";
import { t as getFullServerStats } from "../../../chunks/stats.js";
// src/routes/stats/+page.server.ts
var load = async ({ setHeaders }) => {
	if (!isDbConfigured()) return {
		overview: null,
		roundServers: [],
		roundEvents: [],
		roundDurations: [],
		cashDistribution: [],
		achievementDistribution: [],
		monthlyActivity: [],
		snapshotSeries: []
	};
	const stats = await getFullServerStats();
	if (stats.overview) setArchiveCache(setHeaders);
	return stats;
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map