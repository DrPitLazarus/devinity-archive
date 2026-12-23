import { setArchiveCache } from '#lib/server/http.ts';
import { isDbConfigured } from '#lib/server/db/index.ts';
import { getWeaponsCatalog } from '#lib/server/db/catalogs.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	if (!isDbConfigured()) return { floodWeapons: [], brWeapons: [] };
	const weapons = await getWeaponsCatalog();
	if (weapons.floodWeapons.length > 0) setArchiveCache(setHeaders);
	return weapons;
};
