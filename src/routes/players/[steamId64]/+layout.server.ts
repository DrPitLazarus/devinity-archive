import { error } from '@sveltejs/kit';
import { getPlayerSummary } from '#lib/server/db/players.ts';
import { getSteamBans, getSteamProfile } from '#lib/server/steam.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ params }) => {
	const steamId64 = params.steamId64;
	if (!/^\d{17}$/.test(steamId64)) {
		throw error(400, 'Invalid SteamID64 format.');
	}

	const [summary, steamProfile, steamBans] = await Promise.all([
		getPlayerSummary(steamId64),
		getSteamProfile(steamId64),
		getSteamBans(steamId64)
	]);

	if (!summary) {
		throw error(404, `No Devinity player found for SteamID64 ${steamId64}.`);
	}

	return {
		...summary,
		steamProfile,
		steamBans
	};
};
