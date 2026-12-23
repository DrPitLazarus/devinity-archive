import { t as setArchiveCache } from "../../chunks/http.js";
import { r as isDbConfigured } from "../../chunks/db.js";
import { n as getOverviewStats } from "../../chunks/stats.js";
// src/routes/+page.server.ts
var load = async ({ setHeaders }) => {
	if (!isDbConfigured()) return { overview: null };
	try {
		const overview = await getOverviewStats();
		if (overview) setArchiveCache(setHeaders, 300, 3600);
		return { overview };
	} catch {
		return { overview: null };
	}
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map