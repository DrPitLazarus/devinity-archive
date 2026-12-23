<script lang="ts">
	import { Archive, ExternalLink } from '@lucide/svelte';
	import { formatDateTime, formatNumber } from '#lib/utils/format.ts';
	import { DPL_SNAPSHOT_DATE_LABEL, SNAPSHOT_DATE_LABEL } from '#lib/data/constants.ts';

	let { data } = $props();

	const tableRows = $derived(
		data.meta?.tableCounts
			? Object.entries(data.meta.tableCounts).sort((a, b) => b[1] - a[1])
			: []
	);
</script>

<svelte:head>
	<title>Archive Provenance — Devinity Archive</title>
</svelte:head>

<div class="space-y-8">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<Archive class="h-6 w-6 text-brand" />
			Archive Provenance
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			Read-only historical snapshot of Devinity's databases exported {SNAPSHOT_DATE_LABEL} (with <code class="font-mono text-xs">dpl</code> snapshots through {DPL_SNAPSHOT_DATE_LABEL}).
		</p>
	</div>

	<section class="panel p-5 space-y-3 text-sm text-text-secondary">
		<h2 class="text-base font-semibold text-text-primary">Notes &amp; Limitations</h2>
		<ul class="list-disc pl-5 space-y-1.5 text-xs leading-relaxed">
			<li><strong>Frozen data:</strong> No live game servers are polled. Active sessions at export time are 0, and ban durations reflect snapshot status.</li>
			<li><strong>Missing file:</strong> <code class="font-mono">battleroyale/config_weapons.sql</code> was not in the export; Battle Royale weapons use placeholder IDs (<code class="font-mono">Weapon #1–#29</code>).</li>
			<li><strong>Cleaned quirks:</strong> 515 MySQL zero dates converted to <code class="font-mono">NULL</code>, whitespace/CR trimmed from SteamIDs, <code class="font-mono">1969/1970</code> permanent ban sentinels normalized, and rank <code class="font-mono">10 (Founder)</code> restored.</li>
			<li><strong>Steam API:</strong> Optional via <code class="font-mono">STEAM_API_KEY</code> env var with bounded in-memory caching; legacy hardcoded keys were excluded.</li>
		</ul>
	</section>

	{#if tableRows.length > 0}
		<section class="panel overflow-hidden">
			<div class="px-4 py-3 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2">
				<h2 class="font-semibold text-sm">Imported Tables ({tableRows.length})</h2>
				{#if data.meta}
					<span class="text-xs font-mono text-text-muted">Imported {formatDateTime(data.meta.importedAt)}</span>
				{/if}
			</div>
			<table class="data-table">
				<thead><tr><th>Table</th><th class="text-right">Rows</th></tr></thead>
				<tbody>
					{#each tableRows as [tbl, count]}
						<tr>
							<td class="font-mono text-xs">{tbl}</td>
							<td class="text-right font-mono tabular-nums text-brand">{formatNumber(count)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>
	{/if}

	<section class="space-y-3">
		<div>
			<h2 class="text-lg font-semibold">Original Loadscreen Background Credits</h2>
			<p class="text-xs text-text-muted">
				Preserved from <code class="font-mono">Old/php/old loadscreens/fm/loadscreen/backgrounds.txt</code>. Original <code class="font-mono">devinity.org</code> image mirrors are likely offline; Steam/external links are kept as archival references.
			</p>
		</div>
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="data-table">
					<thead><tr><th>Title</th><th>Author</th><th>Date</th><th>Reference</th></tr></thead>
					<tbody>
						{#each data.loadscreens as bg}
							<tr>
								<td class="font-medium">{bg.title}</td>
								<td class="text-text-secondary">{bg.author}</td>
								<td class="font-mono text-xs text-text-muted">{bg.date}</td>
								<td>
									<a
										href={bg.sourceUrl}
										target="_blank"
										rel="noopener noreferrer"
										class="inline-flex items-center gap-1 text-xs text-brand hover:underline"
									>
										Source <ExternalLink class="h-3 w-3" />
									</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	</section>
</div>
