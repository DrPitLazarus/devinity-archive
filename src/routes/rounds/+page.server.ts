import { isDbConfigured } from '#lib/server/db/index.ts';
import { searchRounds, type RoundSort } from '#lib/server/db/rounds.ts';
import type { PageServerLoad } from './$types';

const VALID_SORTS: RoundSort[] = ['id_desc', 'id_asc', 'duration_desc', 'players_desc', 'players_asc'];

function parseCountParam(raw: string | null): number | null {
	if (raw == null || raw.trim() === '' || !/^\d+$/.test(raw.trim())) return null;
	return Number(raw.trim());
}

export const load: PageServerLoad = async ({ url }) => {
	const rawSort = url.searchParams.get('sort') ?? 'id_desc';
	const filters = {
		server: url.searchParams.get('server') ?? '',
		event: url.searchParams.get('event') ?? '',
		endtype: url.searchParams.get('endtype') ?? '',
		player: url.searchParams.get('player') ?? '',
		beforeId: url.searchParams.get('round') ?? '',
		afterDate: url.searchParams.get('from') ?? '',
		beforeDate: url.searchParams.get('to') ?? '',
		minPlayers: url.searchParams.get('minPlayers') ?? '',
		maxPlayers: url.searchParams.get('maxPlayers') ?? '',
		sort: (VALID_SORTS.includes(rawSort as RoundSort) ? rawSort : 'id_desc') as RoundSort,
		includeTest: url.searchParams.get('test') === '1'
	};
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);

	if (!isDbConfigured()) {
		return { rows: [], page: 1, pageSize: 25, hasNext: false, playerNotFound: false, filters };
	}

	const res = await searchRounds({
		server: filters.server || null,
		event: filters.event || null,
		endtype: filters.endtype || null,
		player: filters.player || null,
		beforeId: filters.beforeId ? Number(filters.beforeId) : null,
		afterDate: filters.afterDate || null,
		beforeDate: filters.beforeDate || null,
		minPlayers: parseCountParam(filters.minPlayers),
		maxPlayers: parseCountParam(filters.maxPlayers),
		sort: filters.sort,
		includeTest: filters.includeTest,
		page,
		pageSize: 25
	});

	return { ...res, filters };
};
