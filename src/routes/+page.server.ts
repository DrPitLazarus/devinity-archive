import { setArchiveCache } from '#lib/server/http.ts';
import { isDbConfigured } from '#lib/server/db/index.ts';
import { getOverviewStats } from '#lib/server/db/stats.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	if (!isDbConfigured()) return { overview: null };
	try {
		const overview = await getOverviewStats();
		if (overview) setArchiveCache(setHeaders, 300, 3600);
		return { overview };
	} catch {
		return { overview: null };
	}
};
