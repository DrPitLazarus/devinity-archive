import { setArchiveCache } from '#lib/server/http.ts';
import { isDbConfigured } from '#lib/server/db/index.ts';
import { getPropsCatalog } from '#lib/server/db/catalogs.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders, url }) => {
	const highlight = Number(url.searchParams.get('highlight') ?? 0) || null;
	if (!isDbConfigured()) return { props: [], highlight };
	const props = await getPropsCatalog();
	if (props.length > 0) setArchiveCache(setHeaders);
	return { props, highlight };
};
