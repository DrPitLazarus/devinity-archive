import { t as setArchiveCache } from "../../../chunks/http.js";
import { r as isDbConfigured } from "../../../chunks/db.js";
import { i as getSongsData } from "../../../chunks/catalogs.js";
// src/routes/songs/+page.server.ts
var load = async ({ setHeaders }) => {
	if (!isDbConfigured()) return {
		normalSongs: [],
		summerSongs: [],
		requests: [],
		modLogs: []
	};
	const songs = await getSongsData();
	if (songs.normalSongs.length > 0) setArchiveCache(setHeaders);
	return songs;
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map