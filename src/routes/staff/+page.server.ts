import { setArchiveCache } from '#lib/server/http.ts';
import { isDbConfigured } from '#lib/server/db/index.ts';
import { getStaffList } from '#lib/server/db/catalogs.ts';
import { getSteamProfilesBatch } from '#lib/server/steam.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	if (!isDbConfigured()) return { snapshotStaff: [], historicalStaff: [], avatars: {} };

	const all = await getStaffList();
	const snapshotStaff = all.filter((s) => s.current_viprank >= 5);
	const historicalStaff = all
		.filter((s) => s.current_viprank < 5)
		.sort((a, b) => b.peak_viprank - a.peak_viprank || a.nick.localeCompare(b.nick, undefined, { sensitivity: 'base' }));

	// Optional Steam avatars for all snapshot + historical staff (batched 100/request, cached 24h)
	const ids = [...snapshotStaff, ...historicalStaff]
		.map((s) => s.steamid64)
		.filter((id): id is string => Boolean(id));
	const profiles = await getSteamProfilesBatch(ids);
	const avatars: Record<string, string> = {};
	for (const [id, p] of Object.entries(profiles)) {
		avatars[id] = p.avatarmedium || p.avatarfull;
	}

	if (all.length > 0) setArchiveCache(setHeaders, 600, 3600);
	return { snapshotStaff, historicalStaff, avatars };
};
