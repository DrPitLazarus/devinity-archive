import { redirect } from '@sveltejs/kit';
import { isDbConfigured } from '#lib/server/db/index.ts';
import { searchPlayers, type LeaderboardSort } from '#lib/server/db/players.ts';
import type { PageServerLoad } from './$types';

const VALID_SORTS: LeaderboardSort[] = [
	'playtime',
	'lastplayed',
	'cash',
	'plvl',
	'damage',
	'destroyed',
	'achcount',
	'br_kills',
	'br_roundswon',
	'br_playtime',
	'br_kd'
];

export const load: PageServerLoad = async ({ url }) => {
	if (!isDbConfigured()) {
		return { rows: [], page: 1, pageSize: 25, hasNext: false, q: '', sort: 'playtime' as LeaderboardSort, rank: null, country: '' };
	}

	const q = url.searchParams.get('q') ?? '';
	const rawSort = url.searchParams.get('sort') ?? 'playtime';
	const sort = (VALID_SORTS.includes(rawSort as LeaderboardSort) ? rawSort : 'playtime') as LeaderboardSort;
	const rawRank = url.searchParams.get('rank');
	const rank = rawRank !== null && rawRank !== '' && /^\d+$/.test(rawRank) ? Number(rawRank) : null;
	const country = (url.searchParams.get('country') ?? '').trim().toUpperCase();
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);

	const res = await searchPlayers({ q, sort, rank, country: country || null, page, pageSize: 25 });

	// If the user pasted an exact SteamID64/SteamID32/profile URL and we found exactly one match, jump straight to their profile
	if (res.directSteam64 && res.rows.length === 1 && res.rows[0].steamid64) {
		throw redirect(302, `/players/${res.rows[0].steamid64}`);
	}

	return {
		...res,
		q,
		sort,
		rank,
		country
	};
};
