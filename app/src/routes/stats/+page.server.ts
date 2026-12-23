import { setArchiveCache } from '#lib/server/http';
import { isDbConfigured } from '#lib/server/db';
import { getFullServerStats } from '#lib/server/db/stats';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	if (!isDbConfigured()) {
		return {
			overview: null,
			roundServers: [],
			roundEvents: [],
			roundDurations: [],
			cashDistribution: [],
			achievementDistribution: [],
			monthlyActivity: [],
			snapshotSeries: []
		};
	}
	const stats = await getFullServerStats();
	if (stats.overview) setArchiveCache(setHeaders);
	return stats;
};
