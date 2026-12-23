import { i as redirect } from "../../../chunks/exports.js";
import { r as isDbConfigured } from "../../../chunks/db.js";
import { m as searchPlayers } from "../../../chunks/players.js";
import { r as getSteamProfilesBatch } from "../../../chunks/steam.js";
// src/routes/players/+page.server.ts
var VALID_SORTS = [
	"playtime",
	"lastplayed",
	"cash",
	"plvl",
	"damage",
	"destroyed",
	"achcount",
	"br_kills",
	"br_roundswon",
	"br_playtime",
	"br_kd"
];
var load = async ({ url }) => {
	if (!isDbConfigured()) return {
		rows: [],
		page: 1,
		pageSize: 25,
		hasNext: false,
		q: "",
		sort: "playtime",
		rank: null,
		country: "",
		avatars: {}
	};
	const q = url.searchParams.get("q") ?? "";
	const rawSort = url.searchParams.get("sort") ?? "playtime";
	const sort = VALID_SORTS.includes(rawSort) ? rawSort : "playtime";
	const rawRank = url.searchParams.get("rank");
	const rank = rawRank !== null && rawRank !== "" && /^\d+$/.test(rawRank) ? Number(rawRank) : null;
	const country = (url.searchParams.get("country") ?? "").trim().toUpperCase();
	const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
	const res = await searchPlayers({
		q,
		sort,
		rank,
		country: country || null,
		page,
		pageSize: 25
	});
	if (res.directSteam64 && res.rows.length === 1 && res.rows[0].steamid64) throw redirect(302, `/players/${res.rows[0].steamid64}`);
	const ids = res.rows.map((p) => p.steamid64).filter((id) => Boolean(id));
	const profiles = await getSteamProfilesBatch(ids);
	const avatars = {};
	for (const [id, p] of Object.entries(profiles)) avatars[id] = p.avatarmedium || p.avatarfull;
	return {
		...res,
		q,
		sort,
		rank,
		country,
		avatars
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map