import { t as setArchiveCache } from "../../../chunks/http.js";
import { r as isDbConfigured } from "../../../chunks/db.js";
import { r as getPropsCatalog } from "../../../chunks/catalogs.js";
// src/routes/props/+page.server.ts
var load = async ({ setHeaders, url }) => {
	const highlight = Number(url.searchParams.get("highlight") ?? 0) || null;
	if (!isDbConfigured()) return {
		props: [],
		highlight
	};
	const props = await getPropsCatalog();
	if (props.length > 0) setArchiveCache(setHeaders);
	return {
		props,
		highlight
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map