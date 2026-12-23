import { isDbConfigured } from '#lib/server/db/index.ts';
import { isSteamApiEnabled } from '#lib/server/steam.ts';
import { SNAPSHOT_DATE_LABEL } from '#lib/data/constants.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async () => {
	return {
		dbConfigured: isDbConfigured(),
		steamApiEnabled: isSteamApiEnabled(),
		snapshotDateLabel: SNAPSHOT_DATE_LABEL
	};
};
