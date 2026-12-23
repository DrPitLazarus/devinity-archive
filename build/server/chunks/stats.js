import { n as getDb } from "./db.js";
// src/lib/server/db/stats.ts
async function getOverviewStats() {
	const [row] = await getDb()`
		SELECT value FROM archive.server_stats_summary WHERE key = 'overview' LIMIT 1
	`;
	return row?.value ?? null;
}
async function getFullServerStats() {
	const sql = getDb();
	const [summaryRows, monthlyActivity, snapshotSeries] = await Promise.all([
		sql`
			SELECT key, value FROM archive.server_stats_summary
		`,
		sql`
			SELECT to_char(month, 'YYYY-MM') AS month,
			       SUM(sessions)::bigint AS sessions,
			       SUM(unique_players)::bigint AS unique_players,
			       SUM(total_seconds)::bigint AS total_seconds
			FROM archive.activity_monthly
			GROUP BY month
			ORDER BY month ASC
		`,
		sql`
			SELECT DISTINCT ON (date_trunc('month', snapshot_date))
				to_char(snapshot_date, 'YYYY-MM') AS month,
				total_rounds, players_lifetime, players_month,
				total_playtime_sec, total_cash, total_tokens,
				total_damage, total_destroyed, avg_cash, avg_ach
			FROM dpl.serverstats_snapshots
			ORDER BY date_trunc('month', snapshot_date) ASC, snapshot_date DESC
		`
	]);
	const map = new Map(summaryRows.map((r) => [r.key, r.value]));
	return {
		overview: map.get("overview") ?? null,
		roundServers: map.get("roundServers") ?? [],
		roundEvents: map.get("roundEvents") ?? [],
		roundDurations: map.get("roundDurations") ?? [],
		cashDistribution: map.get("cashDistribution") ?? [],
		achievementDistribution: map.get("achievementDistribution") ?? [],
		monthlyActivity: monthlyActivity.map((m) => ({
			month: m.month,
			sessions: Number(m.sessions),
			uniquePlayers: Number(m.unique_players),
			hours: Math.round(Number(m.total_seconds) / 3600)
		})),
		snapshotSeries: snapshotSeries.map((s) => ({
			month: s.month,
			totalRounds: s.total_rounds ?? 0,
			playersLifetime: s.players_lifetime ?? 0,
			playersMonth: s.players_month ?? 0,
			playtimeDays: s.total_playtime_sec ? Math.round(Number(s.total_playtime_sec) / 86400) : 0,
			totalCash: s.total_cash ? Number(s.total_cash) : 0,
			totalTokens: s.total_tokens ? Number(s.total_tokens) : 0,
			totalDamage: s.total_damage ? Number(s.total_damage) : 0,
			totalDestroyed: s.total_destroyed ? Number(s.total_destroyed) : 0,
			avgCash: s.avg_cash ?? 0,
			avgAch: s.avg_ach ?? 0
		}))
	};
}
export { getOverviewStats as n, getFullServerStats as t };

//# sourceMappingURL=stats.js.map