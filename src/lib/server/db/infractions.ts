import { getDb } from './index';
import type { BanRow, InfractionRow } from './types';
import { steamId64To32 } from '#lib/utils/steamId.ts';

export async function getActiveBans(params: {
	q?: string;
	unban?: 'all' | 'permanent' | 'timed';
	hideAntiCheat?: boolean;
	page?: number;
	pageSize?: number;
}) {
	const sql = getDb();
	const page = Math.max(1, Math.floor(params.page ?? 1));
	const pageSize = Math.min(50, Math.max(10, Math.floor(params.pageSize ?? 25)));
	const offset = (page - 1) * pageSize;
	const q = (params.q ?? '').trim();

	const [rows, totalRow] = await Promise.all([
		sql<BanRow[]>`
			SELECT b.steamid, b.steamid64, b.name, b.admin, b.clean_admin, b.reason, b.clean_reason,
			       b.is_permanent, b.is_anticheat, b.banned_at, b.unban_at, b.modified_time, b.modified_admin,
			       (SELECT i.id FROM flood.infractions i
			        WHERE i.perpsteamid = b.steamid AND i.type = 'ban'
			        ORDER BY i.id DESC LIMIT 1) AS infraction_id
			FROM flood.bans b
			WHERE true
				${params.unban === 'permanent' ? sql`AND b.is_permanent = true` : sql``}
				${params.unban === 'timed' ? sql`AND b.is_permanent = false` : sql``}
				${params.hideAntiCheat ? sql`AND b.is_anticheat = false` : sql``}
				${q ? sql`AND (b.name ILIKE ${'%' + q + '%'} OR b.steamid ILIKE ${'%' + q + '%'} OR b.clean_reason ILIKE ${'%' + q + '%'})` : sql``}
			ORDER BY b.ban_ts DESC
			LIMIT ${pageSize + 1} OFFSET ${offset}
		`,
		sql<{ count: string }[]>`
			SELECT COUNT(*)::bigint AS count
			FROM flood.bans b
			WHERE true
				${params.unban === 'permanent' ? sql`AND b.is_permanent = true` : sql``}
				${params.unban === 'timed' ? sql`AND b.is_permanent = false` : sql``}
				${params.hideAntiCheat ? sql`AND b.is_anticheat = false` : sql``}
				${q ? sql`AND (b.name ILIKE ${'%' + q + '%'} OR b.steamid ILIKE ${'%' + q + '%'} OR b.clean_reason ILIKE ${'%' + q + '%'})` : sql``}
		`
	]);

	const hasNext = rows.length > pageSize;
	return {
		rows: hasNext ? rows.slice(0, pageSize) : rows,
		total: Number(totalRow[0]?.count ?? 0),
		page,
		pageSize,
		hasNext
	};
}

export async function getInfractions(params: {
	player?: string | null;
	admin?: string | null;
	type?: string | null;
	cluster?: string | null;
	unban?: 'all' | 'permanent' | 'timed' | 'expired';
	dateFrom?: string | null;
	dateTo?: string | null;
	reason?: string | null;
	hideAntiCheat?: boolean;
	hideVoteKick?: boolean;
	includeRemoved?: boolean;
	page?: number;
	pageSize?: number;
}) {
	const sql = getDb();
	const page = Math.max(1, Math.floor(params.page ?? 1));
	const pageSize = Math.min(50, Math.max(10, Math.floor(params.pageSize ?? 25)));
	const offset = (page - 1) * pageSize;

	const rawPlayer = (params.player ?? '').trim();
	const playerS32 = /^\d{17}$/.test(rawPlayer) ? steamId64To32(rawPlayer) : rawPlayer.toUpperCase().startsWith('STEAM_') ? rawPlayer : null;
	const rawAdmin = (params.admin ?? '').trim();
	const adminS32 = /^\d{17}$/.test(rawAdmin) ? steamId64To32(rawAdmin) : rawAdmin.toUpperCase().startsWith('STEAM_') ? rawAdmin : null;
	const type = params.type && ['ban', 'kick', 'warning'].includes(params.type) ? params.type : null;
	const cluster = params.cluster && ['flood', 'battleroyale', 'jailbreak'].includes(params.cluster) ? params.cluster : null;
	const dateFrom = params.dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(params.dateFrom) ? params.dateFrom : null;
	const dateTo = params.dateTo && /^\d{4}-\d{2}-\d{2}$/.test(params.dateTo) ? params.dateTo : null;
	const reason = (params.reason ?? '').trim();

	const rows = await sql<InfractionRow[]>`
		SELECT i.id, i.perpsteamid, i.perpsteamid64, i.perpnick, i.unbanat, i.is_permanent,
		       i.date, i.adminsteamid, i.adminsteamid64, i.adminnick,
		       apd.nick AS current_admin_nick,
		       i.is_anticheat, i.is_votekick, i.reason, i.clean_reason, i.threadid,
		       i.type, i.cluster, i.removed
		FROM flood.infractions i
		LEFT JOIN flood.playerdata apd ON apd.steamid = i.adminsteamid AND apd.beta = false
		WHERE i.perpsteamid <> 'BOT'
			${!params.includeRemoved ? sql`AND i.removed = false` : sql``}
			${playerS32 ? sql`AND i.perpsteamid = ${playerS32}` : rawPlayer ? sql`AND i.perpnick ILIKE ${'%' + rawPlayer + '%'}` : sql``}
			${adminS32 ? sql`AND i.adminsteamid = ${adminS32}` : sql``}
			${type ? sql`AND i.type = ${type}` : sql``}
			${cluster ? sql`AND i.cluster = ${cluster}` : sql``}
			${params.unban === 'permanent' ? sql`AND i.type = 'ban' AND i.is_permanent = true` : sql``}
			${params.unban === 'timed' ? sql`AND i.type = 'ban' AND i.is_permanent = false AND i.unbanat >= TIMESTAMP '2024-10-18 19:03:00'` : sql``}
			${params.unban === 'expired' ? sql`AND i.type = 'ban' AND i.is_permanent = false AND (i.unbanat IS NULL OR i.unbanat < TIMESTAMP '2024-10-18 19:03:00')` : sql``}
			${dateFrom ? sql`AND i.date >= ${dateFrom}::timestamp` : sql``}
			${dateTo ? sql`AND i.date < (${dateTo}::date + INTERVAL '1 day')` : sql``}
			${reason ? sql`AND i.clean_reason ILIKE ${'%' + reason + '%'}` : sql``}
			${params.hideAntiCheat ? sql`AND i.is_anticheat = false` : sql``}
			${params.hideVoteKick ? sql`AND i.is_votekick = false` : sql``}
		ORDER BY i.id DESC
		LIMIT ${pageSize + 1} OFFSET ${offset}
	`;

	const hasNext = rows.length > pageSize;
	return { rows: hasNext ? rows.slice(0, pageSize) : rows, page, pageSize, hasNext };
}

export async function getInfractionAdminDropdown() {
	const sql = getDb();
	return sql<{ steamid: string; nick: string; current_viprank: number; peak_viprank: number; infraction_count: number }[]>`
		SELECT steamid, nick, current_viprank, peak_viprank, infraction_count
		FROM archive.staff_history
		WHERE infraction_count > 0
		ORDER BY current_viprank >= 5 DESC, peak_viprank DESC, infraction_count DESC, nick ASC
	`;
}
