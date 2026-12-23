import { getPlayerActivity } from '#lib/server/db/players';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { player } = await parent();
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
	const activity = await getPlayerActivity(player.id, page, 30);
	return { ...activity, page };
};
