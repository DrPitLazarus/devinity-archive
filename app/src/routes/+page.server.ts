import { setArchiveCache } from '#lib/server/http';
import { isDbConfigured } from '#lib/server/db';
import { getOverviewStats } from '#lib/server/db/stats';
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
