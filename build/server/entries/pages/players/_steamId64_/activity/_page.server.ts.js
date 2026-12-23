import { n as getPlayerActivity } from "../../../../../chunks/players.js";
// src/routes/players/[steamId64]/activity/+page.server.ts
var load = async ({ parent, url }) => {
	const { player } = await parent();
	const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
	return {
		...await getPlayerActivity(player.id, page, 30),
		page
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map