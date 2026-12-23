import { isDbConfigured } from '#lib/server/db/index.ts';
import { getActiveBans } from '#lib/server/db/infractions.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	if (!isDbConfigured()) return { rows: [], total: 0, page: 1, pageSize: 25, hasNext: false, q: '', unban: 'all' as const, hideAntiCheat: false };

	const q = url.searchParams.get('q') ?? '';
	const rawUnban = url.searchParams.get('unban');
	const unban = (rawUnban === 'permanent' || rawUnban === 'timed' ? rawUnban : 'all') as 'all' | 'permanent' | 'timed';
	const hideAntiCheat = url.searchParams.get('hideAc') === '1';
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);

	const res = await getActiveBans({ q, unban, hideAntiCheat, page, pageSize: 25 });
	return { ...res, q, unban, hideAntiCheat };
};
