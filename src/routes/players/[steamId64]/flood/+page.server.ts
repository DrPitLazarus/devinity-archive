import {
	getPlayerFloodAchievements,
	getPlayerFloodFavoriteProps,
	getPlayerFloodFavoriteWeapons,
	getPlayerFloodOwnedWeapons,
	getPlayerFloodRecentRounds,
	getPlayerTokenTransactions
} from '#lib/server/db/players.ts';
import { FM_ACHIEVEMENTS } from '#lib/data/achievementsFm.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { player } = await parent();
	const tab = url.searchParams.get('tab') ?? 'achievements';
	const scope = url.searchParams.get('scope') === 'lifetime' ? 'lifetime' : 'recent';

	if (tab === 'props') {
		return { tab, scope, props: await getPlayerFloodFavoriteProps(player.id, scope) };
	}
	if (tab === 'weapons') {
		return { tab, scope, favWeapons: await getPlayerFloodFavoriteWeapons(player.id, scope) };
	}
	if (tab === 'owned') {
		return { tab, scope, ownedWeapons: await getPlayerFloodOwnedWeapons(player.id) };
	}
	if (tab === 'rounds') {
		return { tab, scope, recentRounds: await getPlayerFloodRecentRounds(player.id, 40) };
	}
	if (tab === 'tokens') {
		return { tab, scope, tokenTx: await getPlayerTokenTransactions(player.id, 60) };
	}

	const rawAch = await getPlayerFloodAchievements(player.id);
	const valMap = new Map(rawAch.map((a) => [a.achkey, a.value]));
	const achievements = FM_ACHIEVEMENTS.map((meta) => {
		const rawVal = valMap.get(meta.id) ?? 0;
		const unlocked = rawVal === -1;
		const progress = unlocked ? 100 : Math.min(100, Math.round((rawVal / Math.max(1, meta.goal)) * 100));
		return { ...meta, value: rawVal, unlocked, progress };
	}).sort((a, b) => (b.progress !== a.progress ? b.progress - a.progress : a.name.localeCompare(b.name)));

	return { tab: 'achievements', scope, achievements };
};
