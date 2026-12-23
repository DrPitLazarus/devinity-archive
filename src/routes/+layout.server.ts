import { isDbConfigured } from '#lib/server/db';
import { isSteamApiEnabled } from '#lib/server/steam';
import { SNAPSHOT_DATE_LABEL } from '#lib/data/constants';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async () => {
	return {
		dbConfigured: isDbConfigured(),
		steamApiEnabled: isSteamApiEnabled(),
		snapshotDateLabel: SNAPSHOT_DATE_LABEL
	};
};
