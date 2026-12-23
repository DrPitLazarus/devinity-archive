import { setArchiveCache } from '#lib/server/http.ts';
import { error } from '@sveltejs/kit';
import { getRoundDetails } from '#lib/server/db/rounds.ts';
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
	setArchiveCache(setHeaders);
	return details;
};
