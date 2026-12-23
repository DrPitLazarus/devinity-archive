import {
	getPlayerBrAchievements,
	getPlayerBrCoinTransactions,
	getPlayerBrCombat,
	getPlayerBrItems
} from '#lib/server/db/players.ts';
import { BR_ACHIEVEMENTS } from '#lib/data/achievementsBr.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { player } = await parent();
	const tab = url.searchParams.get('tab') ?? 'achievements';

	if (tab === 'kills' || tab === 'deaths') {
		return { tab, combat: await getPlayerBrCombat(player.id) };
	}
	if (tab === 'items') {
		return { tab, items: await getPlayerBrItems(player.id) };
	}
	if (tab === 'coins') {
		return { tab, coinTx: await getPlayerBrCoinTransactions(player.id, 60) };
	}

	const rawAch = await getPlayerBrAchievements(player.id);
	const valMap = new Map(rawAch.map((a) => [a.achkey, a.value]));
	const achievements = BR_ACHIEVEMENTS.map((meta) => {
		const rawVal = valMap.get(meta.id) ?? 0;
		const unlocked = rawVal === -1;
		const progress = unlocked ? 100 : Math.min(100, Math.round((rawVal / Math.max(1, meta.goal)) * 100));
		return { ...meta, value: rawVal, unlocked, progress };
	}).sort((a, b) => (b.progress !== a.progress ? b.progress - a.progress : a.name.localeCompare(b.name)));

	return { tab: 'achievements', achievements };
};
