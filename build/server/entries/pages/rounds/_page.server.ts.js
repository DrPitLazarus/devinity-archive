import { r as isDbConfigured } from "../../../chunks/db.js";
import { n as searchRounds } from "../../../chunks/rounds.js";
// src/routes/rounds/+page.server.ts
var VALID_SORTS = [
	"id_desc",
	"id_asc",
	"duration_desc",
	"players_desc",
	"players_asc"
];
function parseCountParam(raw) {
	if (raw == null || raw.trim() === "" || !/^\d+$/.test(raw.trim())) return null;
	return Number(raw.trim());
}
var load = async ({ url }) => {
	const rawSort = url.searchParams.get("sort") ?? "id_desc";
	const filters = {
		server: url.searchParams.get("server") ?? "",
		event: url.searchParams.get("event") ?? "",
		endtype: url.searchParams.get("endtype") ?? "",
		player: url.searchParams.get("player") ?? "",
		beforeId: url.searchParams.get("round") ?? "",
		afterDate: url.searchParams.get("from") ?? "",
		beforeDate: url.searchParams.get("to") ?? "",
		minPlayers: url.searchParams.get("minPlayers") ?? "",
		maxPlayers: url.searchParams.get("maxPlayers") ?? "",
		sort: VALID_SORTS.includes(rawSort) ? rawSort : "id_desc",
		includeTest: url.searchParams.get("test") === "1"
	};
	const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
	if (!isDbConfigured()) return {
		rows: [],
		page: 1,
		pageSize: 25,
		hasNext: false,
		playerNotFound: false,
		filters
	};
	return {
		...await searchRounds({
			server: filters.server || null,
			event: filters.event || null,
			endtype: filters.endtype || null,
			player: filters.player || null,
			beforeId: filters.beforeId ? Number(filters.beforeId) : null,
			afterDate: filters.afterDate || null,
			beforeDate: filters.beforeDate || null,
			minPlayers: parseCountParam(filters.minPlayers),
			maxPlayers: parseCountParam(filters.maxPlayers),
			sort: filters.sort,
			includeTest: filters.includeTest,
			page,
			pageSize: 25
		}),
		filters
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map