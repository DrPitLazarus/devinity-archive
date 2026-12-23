import { t as setArchiveCache } from "../../../chunks/http.js";
import { r as isDbConfigured } from "../../../chunks/db.js";
import { a as getStaffList } from "../../../chunks/catalogs.js";
import { r as getSteamProfilesBatch } from "../../../chunks/steam.js";
// src/routes/staff/+page.server.ts
var load = async ({ setHeaders }) => {
	if (!isDbConfigured()) return {
		snapshotStaff: [],
		historicalStaff: [],
		avatars: {}
	};
	const all = await getStaffList();
	const snapshotStaff = all.filter((s) => s.current_viprank >= 5);
	const historicalStaff = all.filter((s) => s.current_viprank < 5).sort((a, b) => b.peak_viprank - a.peak_viprank || a.nick.localeCompare(b.nick, void 0, { sensitivity: "base" }));
	const ids = [...snapshotStaff, ...historicalStaff].map((s) => s.steamid64).filter((id) => Boolean(id));
	const profiles = await getSteamProfilesBatch(ids);
	const avatars = {};
	for (const [id, p] of Object.entries(profiles)) avatars[id] = p.avatarmedium || p.avatarfull;
	if (all.length > 0) setArchiveCache(setHeaders, 600, 3600);
	return {
		snapshotStaff,
		historicalStaff,
		avatars
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map