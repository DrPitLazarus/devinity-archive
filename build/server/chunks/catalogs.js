import { n as getDb } from "./db.js";
// src/lib/server/db/catalogs.ts
async function getPropsCatalog() {
	const sql = getDb();
	const [props, oldProps] = await Promise.all([sql`
			SELECT cp.id, cp.name, cp.description, cp.model, cp.price, cp.health, cp.floatability,
			       cp.pplimit, cp.buoyancy, cp.mass, cp.physmat, cp.tags, cp.removed, cp.cat, cp.sort_order,
			       COALESCE(ps.total_spawned, 0) AS total_spawned,
			       COALESCE(ps.total_uses, 0) AS total_uses,
			       COALESCE(ps.recent_spawned, 0) AS recent_spawned,
			       COALESCE(ps.recent_uses, 0) AS recent_uses,
			       ps.first_round, ps.last_round
			FROM flood.config_props cp
			LEFT JOIN archive.prop_stats_summary ps ON ps.prop_id = cp.id
			ORDER BY COALESCE(ps.total_spawned, 0) DESC, cp.name ASC
		`, sql`
			SELECT id, name, price, health, model, removed FROM flood.config_props_old
		`]);
	const oldMap = new Map(oldProps.map((o) => [o.id, o]));
	return props.map((p) => {
		const prev = oldMap.get(p.id) ?? null;
		return {
			...p,
			total_spawned: Number(p.total_spawned),
			total_uses: Number(p.total_uses),
			recent_spawned: Number(p.recent_spawned),
			recent_uses: Number(p.recent_uses),
			old_price: prev?.price ?? null,
			old_health: prev?.health ?? null,
			old_name: prev?.name ?? null
		};
	});
}
async function getPropHistory(propId) {
	const sql = getDb();
	const [[prop], dplTrend, recentRounds] = await Promise.all([
		sql`
			SELECT id, name, cat FROM flood.config_props WHERE id = ${propId} LIMIT 1
		`,
		sql`
			SELECT to_char(s.snapshot_date, 'YYYY-MM-DD') AS date, e.spawned, e.last_sum
			FROM dpl.propstats_entries e
			JOIN dpl.propstats_snapshots s ON s.id = e.snapshot_id
			WHERE e.prop_id = ${propId}
			ORDER BY s.snapshot_date ASC
		`,
		sql`
			SELECT to_char(date_trunc('month', r.date), 'YYYY-MM') AS month, SUM(rp.amount)::bigint AS spawned
			FROM flood.rounds_props rp
			JOIN flood.rounds r ON r.id = rp.round
			WHERE rp.prop = ${propId}
			GROUP BY 1
			ORDER BY 1 ASC
		`
	]);
	if (!prop) return null;
	return {
		prop,
		snapshotTrend: dplTrend.map((d) => ({
			label: d.date,
			value: Number(d.spawned)
		})),
		monthlyRounds: recentRounds.map((m) => ({
			label: m.month,
			value: Number(m.spawned)
		}))
	};
}
async function getWeaponsCatalog() {
	const sql = getDb();
	const [floodWeapons, brWeapons] = await Promise.all([sql`
			SELECT cw.id, cw.class, cw.name, cw.weapon_desc, cw.price, cw.viprank, cw.cat, cw.tags,
			       cw.underwater, cw.rpm, cw.damage, cw.pvpdamage, cw.numshots, cw.clipsize, cw.range,
			       cw.removed,
			       COALESCE(ws.total_uses, 0) AS total_uses,
			       COALESCE(ws.total_shots, 0) AS total_shots,
			       COALESCE(ws.total_hits, 0) AS total_hits,
			       COALESCE(ws.accuracy, 0) AS accuracy
			FROM flood.config_weapons_new cw
			LEFT JOIN archive.weapon_stats_summary ws ON ws.weapon_id = cw.id
			ORDER BY COALESCE(ws.total_shots, 0) DESC, cw.name ASC
		`, sql`
			SELECT bw.id, bw.name, bw.is_placeholder,
			       COALESCE(bs.kills, 0) AS kills,
			       COALESCE(bs.headshots, 0) AS headshots
			FROM battleroyale.config_weapons bw
			LEFT JOIN archive.br_weapon_stats_summary bs ON bs.weapon_id = bw.id
			ORDER BY COALESCE(bs.kills, 0) DESC, bw.id ASC
		`]);
	return {
		floodWeapons: floodWeapons.map((w) => ({
			...w,
			total_uses: Number(w.total_uses),
			total_shots: Number(w.total_shots),
			total_hits: Number(w.total_hits)
		})),
		brWeapons: brWeapons.map((w) => ({
			...w,
			kills: Number(w.kills),
			headshots: Number(w.headshots)
		}))
	};
}
async function getStaffList() {
	return getDb()`
		SELECT sh.steamid, sh.steamid64, sh.player_id, sh.nick, sh.current_viprank, sh.peak_viprank,
		       sh.infraction_count, sh.first_seen, sh.last_seen, sh.nationality,
		       xf.user_id AS forum_id
		FROM archive.staff_history sh
		LEFT JOIN xenforo.xf_user_external_auth xf ON xf.provider = 'steam' AND xf.provider_key = sh.steamid64
		ORDER BY sh.current_viprank DESC, sh.peak_viprank DESC, sh.infraction_count DESC, sh.nick ASC
	`;
}
async function getSongsData() {
	const sql = getDb();
	const [normalSongs, summerSongs, requests, modLogs] = await Promise.all([
		sql`
			SELECT s.urlid, s.title, s.length, s.autoplay, s.autoplay_phases, s.autoplay_events,
			       s.autoplay_onlyfirst, s.added, s.uploader, s.uploader_steam64,
			       pd.nick AS uploader_nick, s.removed
			FROM flood.songs_new s
			LEFT JOIN flood.playerdata pd ON pd.steamid = s.uploader AND pd.beta = false
			ORDER BY s.title ASC
		`,
		sql`
			SELECT s.urlid, s.title, s.length, s.autoplay, s.autoplay_phases, s.autoplay_events,
			       s.autoplay_onlyfirst, s.added, s.uploader, s.uploader_steam64,
			       pd.nick AS uploader_nick, s.removed
			FROM flood.songs_summer s
			LEFT JOIN flood.playerdata pd ON pd.steamid = s.uploader AND pd.beta = false
			ORDER BY s.title ASC
		`,
		sql`
			SELECT s.id, s.songtitle, s.yt_vid, s.status, s.date, s.type_custom,
			       s.type_phase, s.type_event, u.xf_name, u.steamid,
			       COALESCE(SUM(r.value), 0)::int AS score,
			       COUNT(*) FILTER (WHERE r.value = 1)::int AS upvotes,
			       COUNT(*) FILTER (WHERE r.value = -1)::int AS downvotes
			FROM dpl.song_requests_songs s
			JOIN dpl.song_requests_users u ON u.id = s.user_id
			LEFT JOIN dpl.song_requests_ratings r ON r.song_id = s.id
			GROUP BY s.id, u.xf_name, u.steamid
			ORDER BY score DESC, s.date DESC
		`,
		sql`
			SELECT l.id, l.date, l.msg, u.xf_name
			FROM dpl.song_requests_logs l
			JOIN dpl.song_requests_users u ON u.id = l.user_id
			ORDER BY l.date DESC
		`
	]);
	return {
		normalSongs,
		summerSongs,
		requests,
		modLogs
	};
}
async function getArchiveMeta() {
	const [row] = await getDb()`
		SELECT value FROM archive.meta WHERE key = 'import' LIMIT 1
	`;
	return row?.value ?? null;
}
export { getStaffList as a, getSongsData as i, getPropHistory as n, getWeaponsCatalog as o, getPropsCatalog as r, getArchiveMeta as t };

//# sourceMappingURL=catalogs.js.map