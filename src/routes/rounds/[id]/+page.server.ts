import { setArchiveCache } from '#lib/server/http.ts';
import { error } from '@sveltejs/kit';
import { getRoundDetails } from '#lib/server/db/rounds.ts';
import { getSteamProfilesBatch } from '#lib/server/steam.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	const roundId = Number(params.id);
	if (!Number.isInteger(roundId) || roundId < 1) {
		throw error(400, 'Invalid round ID.');
	}
	const details = await getRoundDetails(roundId);
	if (!details) {
		throw error(404, `Round #${roundId} not found.`);
	}
	const ids = details.players.map((p) => p.steamid64).filter((id): id is string => Boolean(id));
	const profiles = await getSteamProfilesBatch(ids);
	const avatars: Record<string, string> = {};
	for (const [id, p] of Object.entries(profiles)) {
		avatars[id] = p.avatarmedium || p.avatarfull;
	}
	setArchiveCache(setHeaders);
	return { ...details, avatars };
};
