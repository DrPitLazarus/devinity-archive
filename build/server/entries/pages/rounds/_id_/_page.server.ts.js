import { t as setArchiveCache } from "../../../../chunks/http.js";
import { t as error } from "../../../../chunks/exports.js";
import { t as getRoundDetails } from "../../../../chunks/rounds.js";
import { r as getSteamProfilesBatch } from "../../../../chunks/steam.js";
// src/routes/rounds/[id]/+page.server.ts
var load = async ({ params, setHeaders }) => {
	const roundId = Number(params.id);
	if (!Number.isInteger(roundId) || roundId < 1) throw error(400, "Invalid round ID.");
	const details = await getRoundDetails(roundId);
	if (!details) throw error(404, `Round #${roundId} not found.`);
	const ids = details.players.map((p) => p.steamid64).filter((id) => Boolean(id));
	const profiles = await getSteamProfilesBatch(ids);
	const avatars = {};
	for (const [id, p] of Object.entries(profiles)) avatars[id] = p.avatarmedium || p.avatarfull;
	setArchiveCache(setHeaders);
	return {
		...details,
		avatars
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map