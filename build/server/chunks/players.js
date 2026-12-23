import { n as getDb } from "./db.js";
import { n as parsePlayerQuery } from "./steamId.js";
import { a as resolveSteamVanity } from "./steam.js";
// src/lib/server/db/players.ts
async function searchPlayers(params) {
	const sql = getDb();
	const page = Math.max(1, Math.floor(params.page ?? 1));
	const pageSize = Math.min(50, Math.max(10, Math.floor(params.pageSize ?? 25)));
	const offset = (page - 1) * pageSize;
	const rawQuery = (params.q ?? "").trim();
	const sort = params.sort ?? "playtime";
	const rank = params.rank != null && params.rank >= 0 && params.rank <= 10 ? params.rank : null;
	const country = params.country && /^[A-Z]{2}$/i.test(params.country) ? params.country.toUpperCase() : null;
	let exactSteam64 = null;
	let exactSteam32 = null;
	let nickFilter = null;
	if (rawQuery.length > 0) {
		const parsed = parsePlayerQuery(rawQuery);
		if (parsed.kind === "steam64") exactSteam64 = parsed.value;
		else if (parsed.kind === "steam32") exactSteam32 = parsed.value;
		else if (parsed.kind === "vanity") {
			const resolved = await resolveSteamVanity(parsed.value);
			if (resolved) exactSteam64 = resolved;
			else nickFilter = parsed.value;
		} else nickFilter = parsed.value;
	}
	if (sort.startsWith("br_")) {
		const orderBy = sort === "br_kills" ? sql`br.kills DESC, br.playtime DESC` : sort === "br_roundswon" ? sql`br.roundswon DESC, br.kills DESC` : sort === "br_kd" ? sql`br.kd DESC, br.kills DESC` : sql`br.playtime DESC`;
		const rows = await sql`
			SELECT
				pd.id, pd.steamid, pd.steamid64, pd.nick, pd.cash, pd.exp, pd.playtime,
				pd.nationality, pd.viprank, pd.damage, pd.destroyed, pd.cashearned,
				pd.roundswon, pd.rounds, pd.lastplayed, pd.joined, pd.plvl, pd.wepvalue,
				pd.achcount, pd.isbanned,
				br.kills AS br_kills, br.deaths AS br_deaths, br.roundswon AS br_roundswon,
				br.rounds AS br_rounds, br.playtime AS br_playtime, br.kd AS br_kd
			FROM battleroyale.playerdata br
			JOIN flood.playerdata pd ON pd.id = br.id
			WHERE pd.beta = false
				${sort === "br_kd" ? sql`AND br.rounds >= 10` : sql``}
				${exactSteam64 ? sql`AND pd.steamid64 = ${exactSteam64}` : sql``}
				${exactSteam32 ? sql`AND pd.steamid = ${exactSteam32}` : sql``}
				${nickFilter ? sql`AND pd.nick ILIKE ${"%" + nickFilter + "%"}` : sql``}
				${rank !== null ? sql`AND pd.viprank = ${rank}` : sql``}
				${country ? sql`AND pd.nationality = ${country}` : sql``}
			ORDER BY ${orderBy}
			LIMIT ${pageSize + 1} OFFSET ${offset}
		`;
		const hasNext = rows.length > pageSize;
		return {
			rows: hasNext ? rows.slice(0, pageSize) : rows,
			page,
			pageSize,
			hasNext,
			directSteam64: exactSteam64
		};
	}
	const orderBy = sort === "lastplayed" ? sql`pd.lastplayed DESC NULLS LAST` : sort === "cash" ? sql`pd.cash DESC` : sort === "plvl" ? sql`pd.plvl DESC, pd.exp DESC` : sort === "damage" ? sql`pd.damage DESC` : sort === "destroyed" ? sql`pd.destroyed DESC` : sort === "achcount" ? sql`pd.achcount DESC, pd.playtime DESC` : sql`pd.playtime DESC`;
	const rows = await sql`
		SELECT
			pd.id, pd.steamid, pd.steamid64, pd.nick, pd.cash, pd.exp, pd.playtime,
			pd.nationality, pd.viprank, pd.damage, pd.destroyed, pd.cashearned,
			pd.roundswon, pd.rounds, pd.lastplayed, pd.joined, pd.plvl, pd.wepvalue,
			pd.achcount, pd.isbanned,
			br.kills AS br_kills, br.deaths AS br_deaths, br.roundswon AS br_roundswon,
			br.rounds AS br_rounds, br.playtime AS br_playtime, br.kd AS br_kd
		FROM flood.playerdata pd
		LEFT JOIN battleroyale.playerdata br ON br.id = pd.id
		WHERE pd.beta = false
			${exactSteam64 ? sql`AND pd.steamid64 = ${exactSteam64}` : sql``}
			${exactSteam32 ? sql`AND pd.steamid = ${exactSteam32}` : sql``}
			${nickFilter ? sql`AND pd.nick ILIKE ${"%" + nickFilter + "%"}` : sql``}
			${rank !== null ? sql`AND pd.viprank = ${rank}` : sql``}
			${country ? sql`AND pd.nationality = ${country}` : sql``}
		ORDER BY ${orderBy}
		LIMIT ${pageSize + 1} OFFSET ${offset}
	`;
	const hasNext = rows.length > pageSize;
	return {
		rows: hasNext ? rows.slice(0, pageSize) : rows,
		page,
		pageSize,
		hasNext,
		directSteam64: exactSteam64
	};
}
async function autocompletePlayers(q, limit = 8) {
	const sql = getDb();
	const trimmed = q.trim();
	if (trimmed.length < 2) return [];
	const parsed = parsePlayerQuery(trimmed);
	if (parsed.kind === "steam64") return sql`
			SELECT id, nick, steamid, steamid64, viprank
			FROM flood.playerdata
			WHERE steamid64 = ${parsed.value} AND beta = false
			LIMIT 1
		`;
	if (parsed.kind === "steam32") return sql`
			SELECT id, nick, steamid, steamid64, viprank
			FROM flood.playerdata
			WHERE steamid = ${parsed.value} AND beta = false AND steamid64 IS NOT NULL
			LIMIT 1
		`;
	return sql`
		SELECT id, nick, steamid, steamid64, viprank
		FROM flood.playerdata
		WHERE nick ILIKE ${"%" + trimmed + "%"} AND beta = false AND steamid64 IS NOT NULL
		ORDER BY playtime DESC
		LIMIT ${Math.min(12, limit)}
	`;
}
async function getPlayerSummary(steamId64) {
	const sql = getDb();
	const [player] = await sql`
		SELECT
			pd.id, pd.steamid, pd.steamid64, pd.nick, pd.cash, pd.exp, pd.playtime,
			pd.nationality, pd.viprank, pd.damage, pd.destroyed, pd.cashearned,
			pd.roundswon, pd.rounds, pd.lastplayed, pd.joined, pd.plvl, pd.wepvalue,
			pd.achcount, pd.isbanned,
			pe.description,
			COALESCE(tt.tokens, 0) AS tokens,
			xf.user_id AS forum_id,
			(SELECT COUNT(*)::int FROM flood.infractions i
			 WHERE i.perpsteamid = pd.steamid AND i.removed = false AND i.perpsteamid <> 'BOT') AS infraction_count
		FROM flood.playerdata pd
		LEFT JOIN flood.playerextras pe ON pe.id = pd.id
		LEFT JOIN archive.player_token_totals tt ON tt.pid = pd.id
		LEFT JOIN xenforo.xf_user_external_auth xf ON xf.provider = 'steam' AND xf.provider_key = pd.steamid64
		WHERE pd.steamid64 = ${steamId64}
		ORDER BY pd.beta ASC, pd.id DESC
		LIMIT 1
	`;
	if (!player) return null;
	const [brRow, banRow] = await Promise.all([sql`
			SELECT br.exp, br.playtime, br.lastplayed, br.roundswon, br.rounds, br.plvl,
			       br.kills, br.deaths, br.kd, br.achcount, COALESCE(bc.coins, 0) AS coins
			FROM battleroyale.playerdata br
			LEFT JOIN archive.br_coin_totals bc ON bc.pid = br.id
			WHERE br.id = ${player.id}
			LIMIT 1
		`, sql`
			SELECT clean_reason, clean_admin, is_permanent, is_anticheat, banned_at, unban_at
			FROM flood.bans
			WHERE steamid = ${player.steamid}
			LIMIT 1
		`]);
	return {
		player,
		br: brRow[0] ?? null,
		currentBan: banRow[0] ?? null
	};
}
async function getPlayerFloodAchievements(playerId) {
	return getDb()`
		SELECT achkey, value
		FROM flood.achievements_new
		WHERE id = ${playerId} AND achkey <> ''
	`;
}
async function getPlayerFloodOwnedWeapons(playerId) {
	return getDb()`
		SELECT cw.id, cw.name, cw.cat, cw.price, pw.holstered, cw.removed
		FROM flood.playerweapons pw
		JOIN flood.config_weapons_new cw ON cw.id = pw.weapon
		WHERE pw.id = ${playerId}
		ORDER BY cw.name ASC
	`;
}
async function getPlayerFloodFavoriteProps(playerId, scope = "recent") {
	const sql = getDb();
	if (scope === "lifetime") return sql`
			SELECT rp.prop, COALESCE(cp.name, 'Prop #' || rp.prop) AS name, COALESCE(cp.cat, '') AS cat,
			       COUNT(*)::bigint AS usecount, SUM(rp.amount)::bigint AS spawned
			FROM flood.rounds_props rp
			LEFT JOIN flood.config_props cp ON cp.id = rp.prop
			WHERE rp.ply = ${playerId}
			GROUP BY rp.prop, cp.name, cp.cat
			ORDER BY spawned DESC
			LIMIT 50
		`;
	return sql`
		WITH recent_rounds AS (
			SELECT DISTINCT round
			FROM flood.rounds_props
			WHERE ply = ${playerId}
			ORDER BY round DESC
			LIMIT 100
		)
		SELECT rp.prop, COALESCE(cp.name, 'Prop #' || rp.prop) AS name, COALESCE(cp.cat, '') AS cat,
		       COUNT(*)::bigint AS usecount, SUM(rp.amount)::bigint AS spawned
		FROM flood.rounds_props rp
		JOIN recent_rounds rr ON rr.round = rp.round
		LEFT JOIN flood.config_props cp ON cp.id = rp.prop
		WHERE rp.ply = ${playerId}
		GROUP BY rp.prop, cp.name, cp.cat
		ORDER BY spawned DESC
		LIMIT 50
	`;
}
async function getPlayerFloodFavoriteWeapons(playerId, scope = "recent") {
	const sql = getDb();
	if (scope === "lifetime") return sql`
			SELECT rw.weapon, COALESCE(cw.name, 'Weapon #' || rw.weapon) AS name,
			       COUNT(*)::bigint AS usecount, SUM(rw.shots)::bigint AS shots, SUM(rw.hits)::bigint AS hits,
			       CASE WHEN SUM(rw.shots) > 0 THEN ROUND((SUM(rw.hits)::numeric / SUM(rw.shots)::numeric) * 100, 1)::real ELSE 0 END AS accuracy
			FROM flood.rounds_weapons rw
			LEFT JOIN flood.config_weapons_new cw ON cw.id = rw.weapon
			WHERE rw.ply = ${playerId}
			GROUP BY rw.weapon, cw.name
			ORDER BY usecount DESC, shots DESC
		`;
	return sql`
		WITH recent_rounds AS (
			SELECT DISTINCT round
			FROM flood.rounds_weapons
			WHERE ply = ${playerId}
			ORDER BY round DESC
			LIMIT 100
		)
		SELECT rw.weapon, COALESCE(cw.name, 'Weapon #' || rw.weapon) AS name,
		       COUNT(*)::bigint AS usecount, SUM(rw.shots)::bigint AS shots, SUM(rw.hits)::bigint AS hits,
		       CASE WHEN SUM(rw.shots) > 0 THEN ROUND((SUM(rw.hits)::numeric / SUM(rw.shots)::numeric) * 100, 1)::real ELSE 0 END AS accuracy
		FROM flood.rounds_weapons rw
		JOIN recent_rounds rr ON rr.round = rw.round
		LEFT JOIN flood.config_weapons_new cw ON cw.id = rw.weapon
		WHERE rw.ply = ${playerId}
		GROUP BY rw.weapon, cw.name
		ORDER BY usecount DESC, shots DESC
	`;
}
async function getPlayerFloodRecentRounds(playerId, limit = 30) {
	return getDb()`
		SELECT rp.round, r.date, r.server, r.event, r.duration, rp.damage, rp.destroyed,
		       rp.alivetime, rp.moneyspent, rp.moneyearned, rp.health
		FROM flood.rounds_players rp
		JOIN flood.rounds r ON r.id = rp.round
		WHERE rp.ply = ${playerId}
		ORDER BY rp.round DESC
		LIMIT ${limit}
	`;
}
async function getPlayerTokenTransactions(playerId, limit = 50) {
	return getDb()`
		SELECT transid, time, amount, sum, comment
		FROM flood.playertransactions
		WHERE pid = ${playerId}
		ORDER BY time DESC, transid DESC
		LIMIT ${limit}
	`;
}
async function getPlayerBrAchievements(playerId) {
	return getDb()`
		SELECT achkey, value
		FROM battleroyale.achievements
		WHERE id = ${playerId}
	`;
}
async function getPlayerBrItems(playerId) {
	return getDb()`
		SELECT item, equipped
		FROM battleroyale.playeritems
		WHERE id = ${playerId}
		ORDER BY equipped DESC, item ASC
	`;
}
async function getPlayerBrCombat(playerId) {
	const sql = getDb();
	const [killSummary, deathSummary, playersKilled, playersKilledBy, weaponsKills, weaponsKilledBy] = await Promise.all([
		sql`
				SELECT COUNT(*)::bigint AS kills,
				       COUNT(*) FILTER (WHERE headshot = true)::bigint AS headshots
				FROM battleroyale.kills WHERE killer = ${playerId}
			`,
		sql`
				SELECT COUNT(*)::bigint AS deaths,
				       COUNT(*) FILTER (WHERE headshot = true)::bigint AS headshot,
				       COUNT(*) FILTER (WHERE teamkill = true)::bigint AS teamkill,
				       COUNT(*) FILTER (WHERE spherekill = true)::bigint AS spherekill,
				       COUNT(*) FILTER (WHERE worldkill = true)::bigint AS worldkill
				FROM battleroyale.kills WHERE victim = ${playerId}
			`,
		sql`
				SELECT k.victim, COALESCE(pd.nick, 'Unknown') AS nick, pd.steamid64,
				       COUNT(*)::bigint AS count, COUNT(*) FILTER (WHERE k.headshot = true)::bigint AS headshots
				FROM battleroyale.kills k
				LEFT JOIN flood.playerdata pd ON pd.id = k.victim
				WHERE k.killer = ${playerId}
				GROUP BY k.victim, pd.nick, pd.steamid64
				ORDER BY count DESC
				LIMIT 15
			`,
		sql`
				SELECT k.killer, COALESCE(pd.nick, 'Unknown') AS nick, pd.steamid64,
				       COUNT(*)::bigint AS count, COUNT(*) FILTER (WHERE k.headshot = true)::bigint AS headshots
				FROM battleroyale.kills k
				LEFT JOIN flood.playerdata pd ON pd.id = k.killer
				WHERE k.victim = ${playerId} AND k.killer IS NOT NULL
				GROUP BY k.killer, pd.nick, pd.steamid64
				ORDER BY count DESC
				LIMIT 15
			`,
		sql`
				SELECT k.weapon, COALESCE(cw.name, 'Weapon #' || k.weapon) AS name,
				       COUNT(*)::bigint AS count, COUNT(*) FILTER (WHERE k.headshot = true)::bigint AS headshots
				FROM battleroyale.kills k
				LEFT JOIN battleroyale.config_weapons cw ON cw.id = k.weapon
				WHERE k.killer = ${playerId} AND k.weapon IS NOT NULL
				GROUP BY k.weapon, cw.name
				ORDER BY count DESC
			`,
		sql`
				SELECT k.weapon, COALESCE(cw.name, 'Weapon #' || k.weapon) AS name,
				       COUNT(*)::bigint AS count, COUNT(*) FILTER (WHERE k.headshot = true)::bigint AS headshots
				FROM battleroyale.kills k
				LEFT JOIN battleroyale.config_weapons cw ON cw.id = k.weapon
				WHERE k.victim = ${playerId} AND k.weapon IS NOT NULL
				GROUP BY k.weapon, cw.name
				ORDER BY count DESC
			`
	]);
	return {
		killSummary: killSummary[0] ?? {
			kills: "0",
			headshots: "0"
		},
		deathSummary: deathSummary[0] ?? {
			deaths: "0",
			headshot: "0",
			teamkill: "0",
			spherekill: "0",
			worldkill: "0"
		},
		playersKilled,
		playersKilledBy,
		weaponsKills,
		weaponsKilledBy
	};
}
async function getPlayerBrCoinTransactions(playerId, limit = 50) {
	return getDb()`
		SELECT transid, date, amount, type, comment
		FROM battleroyale.cointransactions
		WHERE pid = ${playerId}
		ORDER BY date DESC, transid DESC
		LIMIT ${limit}
	`;
}
async function getPlayerActivity(playerId, page = 1, pageSize = 30) {
	const sql = getDb();
	const offset = (Math.max(1, page) - 1) * pageSize;
	const [sessions, byServer, totals] = await Promise.all([
		sql`
			SELECT i, start_time, end_time, server, endreason,
			       GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(end_time, start_time) - start_time)))::int AS duration_sec
			FROM flood.playeractivity
			WHERE id = ${playerId}
			ORDER BY start_time DESC
			LIMIT ${pageSize + 1} OFFSET ${offset}
		`,
		sql`
			SELECT server, COUNT(*)::bigint AS sessions,
			       COALESCE(SUM(GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(end_time, start_time) - start_time)))), 0)::bigint AS total_seconds
			FROM flood.playeractivity
			WHERE id = ${playerId}
			GROUP BY server
			ORDER BY total_seconds DESC
		`,
		sql`
			SELECT COUNT(*)::bigint AS total_sessions,
			       COALESCE(SUM(GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(end_time, start_time) - start_time)))), 0)::bigint AS total_seconds,
			       MIN(start_time) AS first_seen, MAX(end_time) AS last_seen
			FROM flood.playeractivity
			WHERE id = ${playerId}
		`
	]);
	const hasNext = sessions.length > pageSize;
	return {
		sessions: hasNext ? sessions.slice(0, pageSize) : sessions,
		hasNext,
		byServer,
		totals: totals[0] ?? {
			total_sessions: "0",
			total_seconds: "0",
			first_seen: null,
			last_seen: null
		}
	};
}
export { getPlayerBrCombat as a, getPlayerFloodFavoriteProps as c, getPlayerFloodRecentRounds as d, getPlayerSummary as f, getPlayerBrCoinTransactions as i, getPlayerFloodFavoriteWeapons as l, searchPlayers as m, getPlayerActivity as n, getPlayerBrItems as o, getPlayerTokenTransactions as p, getPlayerBrAchievements as r, getPlayerFloodAchievements as s, autocompletePlayers as t, getPlayerFloodOwnedWeapons as u };

//# sourceMappingURL=players.js.map