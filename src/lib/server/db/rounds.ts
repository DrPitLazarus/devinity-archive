import { getDb } from './index';
import { steamId64To32 } from '#lib/utils/steamId.ts';

export type RoundSort = 'id_desc' | 'id_asc' | 'duration_desc' | 'players_desc' | 'players_asc';

export interface RoundSearchParams {
	server?: string | null;
	event?: string | null;
	endtype?: string | null;
	player?: string | null;
	beforeId?: number | null;
	afterDate?: string | null;
	beforeDate?: string | null;
	minPlayers?: number | null;
	maxPlayers?: number | null;
	sort?: RoundSort;
	includeTest?: boolean;
	page?: number;
	pageSize?: number;
}

export async function searchRounds(params: RoundSearchParams) {
	const sql = getDb();
	const page = Math.max(1, Math.floor(params.page ?? 1));
	const pageSize = Math.min(50, Math.max(10, Math.floor(params.pageSize ?? 25)));
	const offset = (page - 1) * pageSize;

	const server = params.server && ['EU3', 'US1', 'EU2', 'US3', 'TEST'].includes(params.server) ? params.server : null;
	const event = params.event && /^[a-z]+$/.test(params.event) ? params.event : null;
	const endtype = params.endtype && ['winner', 'timeup'].includes(params.endtype) ? params.endtype : null;
	const maxId = params.beforeId && Number.isFinite(params.beforeId) ? Math.floor(params.beforeId) : null;
	const afterDate = params.afterDate && /^\d{4}-\d{2}-\d{2}$/.test(params.afterDate) ? params.afterDate : null;
	const beforeDate = params.beforeDate && /^\d{4}-\d{2}-\d{2}$/.test(params.beforeDate) ? params.beforeDate : null;
	const minPlayers =
		params.minPlayers != null && Number.isFinite(params.minPlayers) && params.minPlayers >= 0
			? Math.min(1000, Math.floor(params.minPlayers))
			: null;
	const maxPlayers =
		params.maxPlayers != null && Number.isFinite(params.maxPlayers) && params.maxPlayers >= 0
			? Math.min(1000, Math.floor(params.maxPlayers))
			: null;

	let playerId: number | null = null;
	if (params.player) {
		const raw = params.player.trim();
		const s32 = /^\d{17}$/.test(raw) ? steamId64To32(raw) : raw.toUpperCase().startsWith('STEAM_') ? raw : null;
		if (s32) {
			const [p] = await sql<{ id: number }[]>`SELECT id FROM flood.playerdata WHERE steamid = ${s32} AND beta = false LIMIT 1`;
			playerId = p?.id ?? -1;
		} else {
			const [p] = await sql<{ id: number }[]>`SELECT id FROM flood.playerdata WHERE nick ILIKE ${raw} AND beta = false ORDER BY playtime DESC LIMIT 1`;
			playerId = p?.id ?? -1;
		}
	}

	const needsCountAgg =
		minPlayers !== null ||
		maxPlayers !== null ||
		params.sort === 'players_desc' ||
		params.sort === 'players_asc';

	const fastOrderBy =
		params.sort === 'id_asc'
			? sql`r.id ASC`
			: params.sort === 'duration_desc'
				? sql`r.duration DESC NULLS LAST, r.id DESC`
				: params.sort === 'players_desc'
					? sql`c.playercount DESC, c.round DESC`
					: params.sort === 'players_asc'
						? sql`c.playercount ASC, c.round DESC`
						: sql`r.id DESC`;

	const fallbackOrderBy =
		params.sort === 'id_asc'
			? sql`r.id ASC`
			: params.sort === 'duration_desc'
				? sql`r.duration DESC NULLS LAST, r.id DESC`
				: params.sort === 'players_desc'
					? sql`COALESCE(c.playercount, 0) DESC, r.id DESC`
					: params.sort === 'players_asc'
						? sql`COALESCE(c.playercount, 0) ASC, r.id DESC`
						: sql`r.id DESC`;

	type RoundRow = {
		id: number;
		date: Date;
		server: string;
		event: string | null;
		endtype: string | null;
		duration: number | null;
		playercount: number;
	};

	let rows: RoundRow[];
	try {
		// Fast path: uses pre-computed archive.round_player_counts (~15-20 MB with indexes)
		rows = await sql<RoundRow[]>`
			SELECT r.id, r.date, r.server, r.event, r.endtype, r.duration, c.playercount
			FROM archive.round_player_counts c
			JOIN flood.rounds r ON r.id = c.round
			WHERE r.finished = true
				${!server && !params.includeTest ? sql`AND r.server <> 'TEST'` : sql``}
				${server ? sql`AND r.server = ${server}` : sql``}
				${event === 'normal' ? sql`AND r.event IS NULL` : event ? sql`AND r.event = ${event}` : sql``}
				${endtype ? sql`AND r.endtype = ${endtype}` : sql``}
				${maxId ? sql`AND r.id <= ${maxId}` : sql``}
				${afterDate ? sql`AND r.date >= ${afterDate}::timestamp` : sql``}
				${beforeDate ? sql`AND r.date < (${beforeDate}::date + INTERVAL '1 day')` : sql``}
				${playerId !== null ? sql`AND EXISTS (SELECT 1 FROM flood.rounds_players rp2 WHERE rp2.round = r.id AND rp2.ply = ${playerId})` : sql``}
				${minPlayers !== null ? sql`AND c.playercount >= ${minPlayers}` : sql``}
				${maxPlayers !== null ? sql`AND c.playercount <= ${maxPlayers}` : sql``}
			ORDER BY ${fastOrderBy}
			LIMIT ${pageSize + 1} OFFSET ${offset}
		`;
	} catch (err) {
		// Graceful fallback if scripts/migrations/001_round_player_counts.sql hasn't been run yet (PG undefined_table = 42P01)
		if ((err as { code?: string })?.code !== '42P01') throw err;
		rows = needsCountAgg
			? await sql<RoundRow[]>`
				WITH counts AS (
					SELECT rp.round, COUNT(*)::int AS playercount
					FROM flood.rounds_players rp
					GROUP BY rp.round
				)
				SELECT r.id, r.date, r.server, r.event, r.endtype, r.duration,
				       COALESCE(c.playercount, 0) AS playercount
				FROM flood.rounds r
				LEFT JOIN counts c ON c.round = r.id
				WHERE r.finished = true
					${!server && !params.includeTest ? sql`AND r.server <> 'TEST'` : sql``}
					${server ? sql`AND r.server = ${server}` : sql``}
					${event === 'normal' ? sql`AND r.event IS NULL` : event ? sql`AND r.event = ${event}` : sql``}
					${endtype ? sql`AND r.endtype = ${endtype}` : sql``}
					${maxId ? sql`AND r.id <= ${maxId}` : sql``}
					${afterDate ? sql`AND r.date >= ${afterDate}::timestamp` : sql``}
					${beforeDate ? sql`AND r.date < (${beforeDate}::date + INTERVAL '1 day')` : sql``}
					${playerId !== null ? sql`AND EXISTS (SELECT 1 FROM flood.rounds_players rp2 WHERE rp2.round = r.id AND rp2.ply = ${playerId})` : sql``}
					${minPlayers !== null ? sql`AND COALESCE(c.playercount, 0) >= ${minPlayers}` : sql``}
					${maxPlayers !== null ? sql`AND COALESCE(c.playercount, 0) <= ${maxPlayers}` : sql``}
				ORDER BY ${fallbackOrderBy}
				LIMIT ${pageSize + 1} OFFSET ${offset}
			`
			: await sql<RoundRow[]>`
				SELECT r.id, r.date, r.server, r.event, r.endtype, r.duration,
				       (SELECT COUNT(*)::int FROM flood.rounds_players rp WHERE rp.round = r.id) AS playercount
				FROM flood.rounds r
				WHERE r.finished = true
					${!server && !params.includeTest ? sql`AND r.server <> 'TEST'` : sql``}
					${server ? sql`AND r.server = ${server}` : sql``}
					${event === 'normal' ? sql`AND r.event IS NULL` : event ? sql`AND r.event = ${event}` : sql``}
					${endtype ? sql`AND r.endtype = ${endtype}` : sql``}
					${maxId ? sql`AND r.id <= ${maxId}` : sql``}
					${afterDate ? sql`AND r.date >= ${afterDate}::timestamp` : sql``}
					${beforeDate ? sql`AND r.date < (${beforeDate}::date + INTERVAL '1 day')` : sql``}
					${playerId !== null ? sql`AND EXISTS (SELECT 1 FROM flood.rounds_players rp2 WHERE rp2.round = r.id AND rp2.ply = ${playerId})` : sql``}
				ORDER BY ${fallbackOrderBy}
				LIMIT ${pageSize + 1} OFFSET ${offset}
			`;
	}

	const hasNext = rows.length > pageSize;
	return {
		rows: hasNext ? rows.slice(0, pageSize) : rows,
		page,
		pageSize,
		hasNext,
		playerNotFound: playerId === -1
	};
}

export async function getRoundDetails(roundId: number) {
	const sql = getDb();
	const [round] = await sql<
		{
			id: number;
			date: Date;
			server: string;
			event: string | null;
			endtype: string | null;
			duration: number | null;
			finished: boolean;
		}[]
	>`
		SELECT id, date, server, event, endtype, duration, finished
		FROM flood.rounds
		WHERE id = ${roundId}
		LIMIT 1
	`;
	if (!round) return null;

	const [players, props, weapons] = await Promise.all([
		sql<
			{
				ply: number;
				nick: string;
				steamid: string;
				steamid64: string | null;
				nationality: string | null;
				viprank: number;
				curlvl: number;
				curviprank: number;
				damage: number;
				destroyed: number;
				alivetime: number;
				moneyspent: string;
				moneyearned: string;
				health: number;
				teamid: number | null;
				teamname: string | null;
			}[]
		>`
			SELECT rp.ply, COALESCE(pd.nick, 'Unknown') AS nick, COALESCE(pd.steamid, '') AS steamid,
			       pd.steamid64, pd.nationality, COALESCE(pd.viprank, 0) AS viprank,
			       rp.curlvl, rp.curviprank, rp.damage, rp.destroyed, rp.alivetime,
			       rp.moneyspent, rp.moneyearned, rp.health, rp.teamid, rp.teamname
			FROM flood.rounds_players rp
			LEFT JOIN flood.playerdata pd ON pd.id = rp.ply
			WHERE rp.round = ${roundId}
			ORDER BY rp.health DESC, rp.damage DESC
		`,
		sql<{ ply: number; prop: number; name: string; amount: number }[]>`
			SELECT rp.ply, rp.prop, COALESCE(cp.name, 'Prop #' || rp.prop) AS name, rp.amount
			FROM flood.rounds_props rp
			LEFT JOIN flood.config_props cp ON cp.id = rp.prop
			WHERE rp.round = ${roundId}
			ORDER BY rp.amount DESC, name ASC
		`,
		sql<{ ply: number; weapon: number; name: string; shots: number; hits: number }[]>`
			SELECT rw.ply, rw.weapon, COALESCE(cw.name, 'Weapon #' || rw.weapon) AS name, rw.shots, rw.hits
			FROM flood.rounds_weapons rw
			LEFT JOIN flood.config_weapons_new cw ON cw.id = rw.weapon
			WHERE rw.round = ${roundId}
			ORDER BY rw.shots DESC
		`
	]);

	return { round, players, props, weapons };
}
