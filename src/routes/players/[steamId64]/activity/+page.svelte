<script lang="ts">
	import StatCard from '#lib/components/StatCard.svelte';
	import SvgBarChart from '#lib/components/SvgBarChart.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import { formatDate, formatDateTime, formatDuration, formatNumber, formatPlaytime } from '#lib/utils/format.ts';

	let { data } = $props();

	const avgSessionSec = $derived(
		Number(data.totals.total_sessions) > 0
			? Math.round(Number(data.totals.total_seconds) / Number(data.totals.total_sessions))
			: 0
	);
</script>

<div class="space-y-5">
	<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
		<StatCard label="Total Sessions" value={formatNumber(data.totals.total_sessions)} accent="brand" />
		<StatCard label="Logged Time" value={formatPlaytime(data.totals.total_seconds)} />
		<StatCard label="Avg Session" value={formatDuration(avgSessionSec)} />
		<StatCard label="Active Span" value={formatDate(data.totals.first_seen)} sub="to {formatDate(data.totals.last_seen)}" />
	</div>

	{#if data.byServer.length > 0}
		<div class="panel p-5 space-y-3">
			<h3 class="text-sm font-semibold">Hours by Server</h3>
			<SvgBarChart
				items={data.byServer.map((s) => ({ label: s.server, value: Math.round(Number(s.total_seconds) / 3600) }))}
				color="#38bdf8"
			/>
		</div>
	{/if}

	<div class="panel overflow-hidden">
		<table class="data-table">
			<thead>
				<tr>
					<th>Server</th>
					<th>Connected</th>
					<th>Disconnected</th>
					<th class="text-right">Duration</th>
					<th class="text-right">End Reason</th>
				</tr>
			</thead>
			<tbody>
				{#if data.sessions.length === 0}
					<tr><td colspan="5" class="py-10 text-center text-text-muted">No session logs recorded (logs began Mar 2016).</td></tr>
				{:else}
					{#each data.sessions as s}
						<tr>
							<td><span class="badge bg-bg-elevated border-border-subtle">{s.server}</span></td>
							<td class="font-mono text-xs text-text-secondary">{formatDateTime(s.start_time)}</td>
							<td class="font-mono text-xs text-text-muted">{formatDateTime(s.end_time)}</td>
							<td class="text-right font-mono tabular-nums">{formatPlaytime(s.duration_sec)}</td>
							<td class="text-right font-mono text-xs text-text-muted">#{s.endreason}</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>

	<Pagination currentPage={data.page} hasNext={data.hasNext} />
</div>
