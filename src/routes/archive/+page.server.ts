import { setArchiveCache } from '#lib/server/http.ts';
import { isDbConfigured } from '#lib/server/db/index.ts';
import { getArchiveMeta } from '#lib/server/db/catalogs.ts';
import { LOADSCREEN_CREDITS } from '#lib/data/loadscreens.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	const meta = isDbConfigured() ? await getArchiveMeta().catch(() => null) : null;
	if (meta) setArchiveCache(setHeaders);
	return { meta, loadscreens: LOADSCREEN_CREDITS };
};
