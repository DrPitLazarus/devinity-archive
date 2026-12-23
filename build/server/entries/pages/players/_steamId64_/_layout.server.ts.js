import { t as error } from "../../../../chunks/exports.js";
import { f as getPlayerSummary } from "../../../../chunks/players.js";
import { n as getSteamProfile, t as getSteamBans } from "../../../../chunks/steam.js";
// src/routes/players/[steamId64]/+layout.server.ts
var load = async ({ params }) => {
	const steamId64 = params.steamId64;
	if (!/^\d{17}$/.test(steamId64)) throw error(400, "Invalid SteamID64 format.");
	const [summary, steamProfile, steamBans] = await Promise.all([
		getPlayerSummary(steamId64),
		getSteamProfile(steamId64),
		getSteamBans(steamId64)
	]);
	if (!summary) throw error(404, `No Devinity player found for SteamID64 ${steamId64}.`);
	return {
		...summary,
		steamProfile,
		steamBans
	};
};
export { load };

//# sourceMappingURL=_layout.server.ts.js.map