import { json } from '@sveltejs/kit';
import { autocompletePlayers } from '#lib/server/db/players.ts';
import { isDbConfigured } from '#lib/server/db/index.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	if (!isDbConfigured()) return json([]);
	const q = url.searchParams.get('q') ?? '';
	if (q.trim().length < 2) return json([]);
	try {
		const results = await autocompletePlayers(q, 8);
		return json(results, {
			headers: { 'Cache-Control': 'public, max-age=60' }
		});
	} catch {
		return json([], { status: 500 });
	}
};
