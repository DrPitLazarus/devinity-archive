import { isDbConfigured } from '#lib/server/db/index.ts';
import { getInfractionAdminDropdown, getInfractions } from '#lib/server/db/infractions.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	if (!isDbConfigured()) {
		return {
			rows: [],
			admins: [],
			page: 1,
			pageSize: 25,
			hasNext: false,
			filters: {
				player: '',
				admin: '',
				type: '',
				cluster: '',
				unban: 'all',
				dateFrom: '',
				dateTo: '',
				reason: '',
				hideAc: false,
				hideVk: false,
				includeRemoved: false
			}
		};
	}

	const filters = {
		player: url.searchParams.get('player') ?? '',
		admin: url.searchParams.get('admin') ?? '',
		type: url.searchParams.get('type') ?? '',
		cluster: url.searchParams.get('cluster') ?? '',
		unban: (url.searchParams.get('unban') ?? 'all') as 'all' | 'permanent' | 'timed' | 'expired',
		dateFrom: url.searchParams.get('from') ?? '',
		dateTo: url.searchParams.get('to') ?? '',
		reason: url.searchParams.get('reason') ?? '',
		hideAc: url.searchParams.get('hideAc') === '1',
		hideVk: url.searchParams.get('hideVk') === '1',
		includeRemoved: url.searchParams.get('removed') === '1'
	};
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);

	const [res, admins] = await Promise.all([
		getInfractions({
			player: filters.player || null,
			admin: filters.admin || null,
			type: filters.type || null,
			cluster: filters.cluster || null,
			unban: filters.unban,
			dateFrom: filters.dateFrom || null,
			dateTo: filters.dateTo || null,
			reason: filters.reason || null,
			hideAntiCheat: filters.hideAc,
			hideVoteKick: filters.hideVk,
			includeRemoved: filters.includeRemoved,
			page,
			pageSize: 25
		}),
		getInfractionAdminDropdown()
	]);

	return { ...res, admins, filters };
};
