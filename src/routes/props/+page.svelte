<script lang="ts">
	import { Box, X } from '@lucide/svelte';
	import SvgLineChart from '#lib/components/SvgLineChart.svelte';
	import { formatCurrency, formatNumber } from '#lib/utils/format.ts';

	let { data } = $props();

	let search = $state('');
	let tab = $state<'all' | 'unused' | 'changed'>('all');
	let sortBy = $state<'total_spawned' | 'recent_spawned' | 'price' | 'health' | 'name'>('total_spawned');
	let showRemoved = $state(true);

	let selected = $state<{
		prop: { id: number; name: string; cat: string };
		snapshotTrend: { label: string; value: number }[];
		monthlyRounds: { label: string; value: number }[];
	} | null>(null);
	let loadingProp = $state(false);

	async function openProp(id: number) {
		loadingProp = true;
		selected = null;
		try {
			const res = await fetch(`/api/props/${id}`);
			if (res.ok) selected = await res.json();
		} finally {
			loadingProp = false;
		}
	}

	$effect(() => {
		if (data.highlight) openProp(data.highlight);
	});

	const filtered = $derived.by(() => {
		const q = search.trim().toLowerCase();
		let list = data.props.filter((p) => {
			if (!showRemoved && p.removed) return false;
			if (tab === 'unused' && p.recent_spawned > 0) return false;
			if (tab === 'changed' && p.old_price === p.price && p.old_health === p.health) return false;
			if (q && !p.name.toLowerCase().includes(q) && !p.cat.toLowerCase().includes(q) && !p.tags.toLowerCase().includes(q)) return false;
			return true;
		});
		list = [...list].sort((a, b) => {
			if (sortBy === 'name') return a.name.localeCompare(b.name);
			return (b[sortBy] ?? 0) - (a[sortBy] ?? 0);
		});
		return list;
	});
</script>

<svelte:head>
	<title>Props — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<Box class="h-6 w-6 text-purple" />
			Prop Catalog &amp; Usage Trends
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			203 Flood props compared with <code class="font-mono text-xs">config_props_old</code>. Click any prop to inspect 2017–2024 spawn trends.
		</p>
	</div>

	<div class="panel p-4 flex flex-wrap items-center justify-between gap-3">
		<div class="flex flex-wrap gap-1.5">
			<button type="button" onclick={() => (tab = 'all')} class="btn text-xs py-1.5 px-3 {tab === 'all' ? 'btn-primary' : 'btn-secondary'}">All ({data.props.length})</button>
			<button type="button" onclick={() => (tab = 'unused')} class="btn text-xs py-1.5 px-3 {tab === 'unused' ? 'btn-primary' : 'btn-secondary'}">Unused Recently</button>
			<button type="button" onclick={() => (tab = 'changed')} class="btn text-xs py-1.5 px-3 {tab === 'changed' ? 'btn-primary' : 'btn-secondary'}">Changed vs Old</button>
		</div>
		<div class="flex flex-wrap items-center gap-3">
			<input type="search" bind:value={search} placeholder="Search prop, category, tag..." class="input-field w-56 text-xs" />
			<select bind:value={sortBy} class="input-field text-xs">
				<option value="total_spawned">Sort: Lifetime Spawns</option>
				<option value="recent_spawned">Sort: Recent Spawns</option>
				<option value="price">Sort: Price</option>
				<option value="health">Sort: Health</option>
				<option value="name">Sort: Name</option>
			</select>
			<label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
				<input type="checkbox" bind:checked={showRemoved} class="accent-brand" /> Show Removed
			</label>
		</div>
	</div>

	<div class="panel overflow-hidden">
		<div class="overflow-x-auto">
			<table class="data-table">
				<thead>
					<tr>
						<th>Prop</th>
						<th>Category</th>
						<th class="text-right">Price</th>
						<th class="text-right">HP</th>
						<th class="text-right">Float</th>
						<th class="text-right">Lifetime</th>
						<th class="text-right">Last 25k Rounds</th>
					</tr>
				</thead>
				<tbody>
					{#each filtered as p}
						<tr class="cursor-pointer {p.removed ? 'opacity-55' : ''}" onclick={() => openProp(p.id)}>
							<td>
								<div class="font-medium flex items-center gap-2">
									<span>{p.name}</span>
									{#if p.removed}<span class="badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>{/if}
								</div>
								{#if p.description}<div class="text-[11px] text-text-muted max-w-md truncate">{p.description}</div>{/if}
							</td>
							<td class="text-xs text-text-muted whitespace-nowrap">{p.cat}</td>
							<td class="text-right font-mono tabular-nums">
								{formatCurrency(p.price)}
								{#if p.old_price !== null && p.old_price !== p.price}
									<span class="block text-[10px] text-text-muted line-through">{formatCurrency(p.old_price)}</span>
								{/if}
							</td>
							<td class="text-right font-mono tabular-nums">
								{formatNumber(p.health)}
								{#if p.old_health !== null && p.old_health !== p.health}
									<span class="block text-[10px] text-text-muted line-through">{formatNumber(p.old_health)}</span>
								{/if}
							</td>
							<td class="text-right font-mono text-xs text-text-muted">{p.floatability}</td>
							<td class="text-right font-mono tabular-nums text-brand">{formatNumber(p.total_spawned)}</td>
							<td class="text-right font-mono tabular-nums text-text-secondary">{formatNumber(p.recent_spawned)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

{#if loadingProp || selected}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
		<div class="panel-elevated w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
			<div class="flex items-start justify-between gap-4">
				<div>
					<h2 class="text-xl font-bold">{selected ? selected.prop.name : 'Loading...'}</h2>
					{#if selected}<p class="text-xs text-text-muted">Prop #{selected.prop.id} · {selected.prop.cat}</p>{/if}
				</div>
				<button type="button" onclick={() => { selected = null; loadingProp = false; }} class="btn btn-ghost p-1.5" aria-label="Close">
					<X class="h-5 w-5" />
				</button>
			</div>

			{#if loadingProp}
				<p class="py-12 text-center text-sm text-text-muted">Loading prop history…</p>
			{:else if selected}
				<div class="space-y-2">
					<h3 class="text-sm font-semibold">Cumulative Lifetime Spawns (dpl Snapshots, 2017–2024)</h3>
					<SvgLineChart points={selected.snapshotTrend} color="#a78bfa" height={190} />
				</div>
				<div class="space-y-2 pt-3 border-t border-border-subtle">
					<h3 class="text-sm font-semibold">Monthly Spawns in Recorded Rounds (2019–2024)</h3>
					<SvgLineChart points={selected.monthlyRounds} color="#94cc4b" height={190} />
				</div>
			{/if}
		</div>
	</div>
{/if}
