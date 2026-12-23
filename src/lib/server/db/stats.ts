import { getDb } from './index';
import type { LabelValue, OverviewStats } from './types';

export async function getOverviewStats(): Promise<OverviewStats | null> {
	const sql = getDb();
	const [row] = await sql<{ value: OverviewStats }[]>`
		SELECT value FROM archive.server_stats_summary WHERE key = 'overview' LIMIT 1
	`;
	return row?.value ?? null;
}

export async function getFullServerStats() {
	const sql = getDb();
	const [summaryRows, monthlyActivity, snapshotSeries] = await Promise.all([
		sql<{ key: string; value: unknown }[]>`
			SELECT key, value FROM archive.server_stats_summary
		`,
		sql<{ month: string; sessions: string; unique_players: string; total_seconds: string }[]>`
			SELECT to_char(month, 'YYYY-MM') AS month,
			       SUM(sessions)::bigint AS sessions,
			       SUM(unique_players)::bigint AS unique_players,
			       SUM(total_seconds)::bigint AS total_seconds
			FROM archive.activity_monthly
			GROUP BY month
			ORDER BY month ASC
		`,
		// Downsample 12,174 snapshots to ~90 monthly points (last snapshot per month) for crisp fast SVG charts
		sql<
			{
				month: string;
				total_rounds: number | null;
				players_lifetime: number | null;
				players_month: number | null;
				total_playtime_sec: string | null;
				total_cash: string | null;
				total_tokens: string | null;
				total_damage: string | null;
				total_destroyed: string | null;
				avg_cash: number | null;
				avg_ach: number | null;
			}[]
		>`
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
		overview: (map.get('overview') ?? null) as OverviewStats | null,
		roundServers: (map.get('roundServers') ?? []) as LabelValue[],
		roundEvents: (map.get('roundEvents') ?? []) as LabelValue[],
		roundDurations: (map.get('roundDurations') ?? []) as LabelValue[],
		cashDistribution: (map.get('cashDistribution') ?? []) as LabelValue[],
		achievementDistribution: (map.get('achievementDistribution') ?? []) as LabelValue[],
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
