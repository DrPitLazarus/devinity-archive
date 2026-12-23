import { r as isDbConfigured } from "../../../../chunks/db.js";
import { t as getActiveBans } from "../../../../chunks/infractions.js";
// src/routes/infractions/bans/+page.server.ts
var load = async ({ url }) => {
	if (!isDbConfigured()) return {
		rows: [],
		total: 0,
		page: 1,
		pageSize: 25,
		hasNext: false,
		q: "",
		unban: "all",
		hideAntiCheat: false
	};
	const q = url.searchParams.get("q") ?? "";
	const rawUnban = url.searchParams.get("unban");
	const unban = rawUnban === "permanent" || rawUnban === "timed" ? rawUnban : "all";
	const hideAntiCheat = url.searchParams.get("hideAc") === "1";
	const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
	return {
		...await getActiveBans({
			q,
			unban,
			hideAntiCheat,
			page,
			pageSize: 25
		}),
		q,
		unban,
		hideAntiCheat
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map