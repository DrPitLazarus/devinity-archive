<script lang="ts">
	import { BarChart3 } from '@lucide/svelte';
	import StatCard from '#lib/components/StatCard.svelte';
	import SvgBarChart from '#lib/components/SvgBarChart.svelte';
	import SvgLineChart from '#lib/components/SvgLineChart.svelte';
	import { formatEventName } from '#lib/data/constants.ts';
	import { formatCompact, formatCurrency, formatNumber, formatPlaytime } from '#lib/utils/format.ts';

	let { data } = $props();

	let trendMetric = $state<'playersLifetime' | 'totalRounds' | 'playersMonth' | 'playtimeDays' | 'totalCash' | 'totalDamage'>('playersLifetime');

	const trendOptions = [
		{ key: 'playersLifetime', label: 'Lifetime Players', color: '#94cc4b' },
		{ key: 'playersMonth', label: 'Monthly Active', color: '#38bdf8' },
		{ key: 'totalRounds', label: 'Total Rounds', color: '#a78bfa' },
		{ key: 'playtimeDays', label: 'Total Days Played', color: '#f59e0b' },
		{ key: 'totalCash', label: 'Total Economy Cash', color: '#94cc4b' },
		{ key: 'totalDamage', label: 'Total Damage', color: '#ef4444' }
	] as const;

	const activeTrend = $derived(trendOptions.find((t) => t.key === trendMetric) ?? trendOptions[0]);
	const trendPoints = $derived(
		data.snapshotSeries.map((s) => ({
			label: s.month,
			value: Number(s[trendMetric] ?? 0)
		}))
	);
</script>

<svelte:head>
	<title>Server Stats — Devinity Archive</title>
</svelte:head>

<div class="space-y-8">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<BarChart3 class="h-6 w-6 text-brand" />
			Server Statistics
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			Pre-computed snapshot totals from the Oct 2024 export plus 7.4 years of historical <code class="font-mono text-xs">dpl.serverstats</code> trends.
		</p>
	</div>

	{#if !data.overview}
		<p class="panel p-8 text-center text-text-muted">No server statistics available yet. Import the database first.</p>
	{:else}
		<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
			<StatCard label="Flood Players" value={formatNumber(data.overview.totalPlayers)} sub="{formatNumber(data.overview.playersLast30d)} in final 30d" accent="brand" />
			<StatCard label="Total Playtime" value={formatPlaytime(data.overview.totalPlaytimeSec).split(' ')[0]} sub="{formatNumber(data.overview.totalSessions)} sessions" />
			<StatCard label="Total Cash" value={formatCompact(data.overview.totalCash)} sub="Avg {formatCurrency(data.overview.avgCash)}" accent="brand" />
			<StatCard label="Total Tokens" value={formatCompact(data.overview.totalTokens)} accent="info" />
			<StatCard label="Damage Dealt" value={formatCompact(data.overview.totalDamage)} accent="br" />
			<StatCard label="Props Destroyed" value={formatCompact(data.overview.totalDestroyed)} />
			<StatCard label="Props Spawned" value={formatCompact(data.overview.totalPropsUsed)} sub="Since May 2019" />
			<StatCard label="Shots Fired" value={formatCompact(data.overview.totalShotsFired)} sub="Avg {data.overview.avgAchievements} ach/player" />
		</section>

		{#if data.snapshotSeries.length > 1}
			<section class="panel p-5 space-y-4">
				<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
					<div>
						<h2 class="font-semibold">Historical Snapshot Trend (2017–2024)</h2>
						<p class="text-xs text-text-muted">Downsampled monthly from {formatNumber(data.overview.serverStatsSnapshots)} archived snapshots.</p>
					</div>
					<div class="flex flex-wrap gap-1.5">
						{#each trendOptions as opt}
							<button
								type="button"
								onclick={() => (trendMetric = opt.key)}
								class="btn text-xs py-1 px-2.5 {trendMetric === opt.key ? 'btn-primary' : 'btn-secondary'}"
							>
								{opt.label}
							</button>
						{/each}
					</div>
				</div>
				<SvgLineChart points={trendPoints} color={activeTrend.color} height={240} />
			</section>
		{/if}

		{#if data.monthlyActivity.length > 1}
			<section class="panel p-5 space-y-3">
				<div>
					<h2 class="font-semibold">Monthly Sessions (2016–2024)</h2>
					<p class="text-xs text-text-muted">Derived from 2.29M rows in <code class="font-mono">flood.playeractivity</code> across Flood &amp; BR servers.</p>
				</div>
				<SvgLineChart
					points={data.monthlyActivity.map((m) => ({ label: m.month, value: m.sessions }))}
					color="#38bdf8"
					height={220}
				/>
			</section>
		{/if}

		<section class="grid grid-cols-1 lg:grid-cols-2 gap-5">
			<div class="panel p-5 space-y-3">
				<h2 class="font-semibold">Rounds by Server</h2>
				<SvgBarChart items={data.roundServers} color="#38bdf8" />
			</div>
			<div class="panel p-5 space-y-3">
				<h2 class="font-semibold">Round Fight Duration</h2>
				<p class="text-xs text-text-muted">Average: {data.overview.avgRoundDuration}s (excluding TEST server).</p>
				<SvgBarChart items={data.roundDurations} color="#94cc4b" horizontal={false} />
			</div>
			<div class="panel p-5 space-y-3">
				<h2 class="font-semibold">Rounds by Event Type (14 Events)</h2>
				<SvgBarChart
					items={data.roundEvents.map((e) => ({ label: formatEventName(e.label), value: e.value }))}
					color="#a78bfa"
				/>
			</div>
			<div class="panel p-5 space-y-5">
				<div class="space-y-3">
					<h2 class="font-semibold">Player Cash Distribution</h2>
					<SvgBarChart items={data.cashDistribution} color="#94cc4b" compactValues />
				</div>
				<div class="space-y-3 pt-2 border-t border-border-subtle">
					<h2 class="font-semibold">Flood Achievements Distribution</h2>
					<SvgBarChart items={data.achievementDistribution} color="#f59e0b" compactValues />
				</div>
			</div>
		</section>
	{/if}
</div>
