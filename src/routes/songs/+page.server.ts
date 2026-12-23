import { setArchiveCache } from '#lib/server/http.ts';
import { isDbConfigured } from '#lib/server/db/index.ts';
import { getSongsData } from '#lib/server/db/catalogs.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	if (!isDbConfigured()) return { normalSongs: [], summerSongs: [], requests: [], modLogs: [] };
	const songs = await getSongsData();
	if (songs.normalSongs.length > 0) setArchiveCache(setHeaders);
	return songs;
};
