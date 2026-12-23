import { json } from '@sveltejs/kit';
import { checkDbHealth } from '#lib/server/db/index.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const db = await checkDbHealth();
	const rssMb = Math.round((process.memoryUsage().rss / 1024 / 1024) * 10) / 10;
	const status = db.ok ? 200 : 503;
	return json(
		{
			status: db.ok ? 'ok' : 'degraded',
			db,
			uptimeSec: Math.round(process.uptime()),
			rssMb
		},
		{ status }
	);
};
