import { t as setArchiveCache } from "../../../chunks/http.js";
import { r as isDbConfigured } from "../../../chunks/db.js";
import { o as getWeaponsCatalog } from "../../../chunks/catalogs.js";
// src/routes/weapons/+page.server.ts
var load = async ({ setHeaders }) => {
	if (!isDbConfigured()) return {
		floodWeapons: [],
		brWeapons: []
	};
	const weapons = await getWeaponsCatalog();
	if (weapons.floodWeapons.length > 0) setArchiveCache(setHeaders);
	return weapons;
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map