import { json, error } from '@sveltejs/kit';
import { getPropHistory } from '#lib/server/db/catalogs.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id < 1 || id > 300) {
		throw error(400, 'Invalid prop ID');
	}
	const data = await getPropHistory(id);
	if (!data) throw error(404, 'Prop not found');
	return json(data, {
		headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' }
	});
};
