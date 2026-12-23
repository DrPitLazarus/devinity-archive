<script lang="ts">
	import { Crosshair } from '@lucide/svelte';
	import RankBadge from '#lib/components/RankBadge.svelte';
	import { formatCurrency, formatNumber } from '#lib/utils/format.ts';

	let { data } = $props();
	let mode = $state<'flood' | 'br'>('flood');
	let search = $state('');
	let showRemoved = $state(true);

	const floodFiltered = $derived(
		data.floodWeapons.filter((w) => {
			if (!showRemoved && w.removed) return false;
			const q = search.trim().toLowerCase();
			if (q && !w.name.toLowerCase().includes(q) && !w.cat.toLowerCase().includes(q) && !w.class.toLowerCase().includes(q)) return false;
			return true;
		})
	);
</script>

<svelte:head>
	<title>Weapons — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<Crosshair class="h-6 w-6 text-br" />
			Weapon Catalog &amp; Stats
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			All 75 Flood weapons with aggregate accuracy from 2M round logs, plus Battle Royale kill totals.
		</p>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex gap-1.5">
			<button type="button" onclick={() => (mode = 'flood')} class="btn text-xs py-1.5 px-3 {mode === 'flood' ? 'btn-primary' : 'btn-secondary'}">Flood ({data.floodWeapons.length})</button>
			<button type="button" onclick={() => (mode = 'br')} class="btn text-xs py-1.5 px-3 {mode === 'br' ? 'btn-primary' : 'btn-secondary'}">Battle Royale ({data.brWeapons.length})</button>
		</div>
		{#if mode === 'flood'}
			<div class="flex items-center gap-3">
				<input type="search" bind:value={search} placeholder="Search weapon or category..." class="input-field w-56 text-xs" />
				<label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
					<input type="checkbox" bind:checked={showRemoved} class="accent-brand" /> Show Removed
				</label>
			</div>
		{/if}
	</div>

	{#if mode === 'flood'}
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="data-table">
					<thead>
						<tr>
							<th>Weapon</th>
							<th>Category</th>
							<th class="text-right">Price</th>
							<th class="text-right">DMG / PvP</th>
							<th class="text-right">RPM</th>
							<th class="text-right">Uses</th>
							<th class="text-right">Shots</th>
							<th class="text-right">Accuracy</th>
						</tr>
					</thead>
					<tbody>
						{#each floodFiltered as w}
							<tr class={w.removed ? 'opacity-55' : ''}>
								<td>
									<div class="flex items-center gap-2">
										<span class="font-medium">{w.name}</span>
										{#if w.viprank}<RankBadge rank={w.viprank} short />{/if}
										{#if w.removed}<span class="badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>{/if}
									</div>
									<div class="font-mono text-[10px] text-text-muted">{w.class}</div>
								</td>
								<td class="text-xs text-text-muted whitespace-nowrap">{w.cat}</td>
								<td class="text-right font-mono text-xs tabular-nums">
									{w.price === -1 ? 'Unlisted' : w.price === 0 ? 'Free' : formatCurrency(w.price)}
								</td>
								<td class="text-right font-mono text-xs tabular-nums">
									{w.damage ?? '—'} / {w.pvpdamage ?? '—'}
								</td>
								<td class="text-right font-mono text-xs tabular-nums text-text-secondary">{w.rpm ?? '—'}</td>
								<td class="text-right font-mono tabular-nums">{formatNumber(w.total_uses)}</td>
								<td class="text-right font-mono tabular-nums text-text-secondary">{formatNumber(w.total_shots)}</td>
								<td class="text-right font-mono tabular-nums text-brand">{w.accuracy}%</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{:else}
		<div class="rounded-lg border border-br/35 bg-br/10 px-4 py-2.5 text-xs text-br">
			<strong>Note:</strong> <code class="font-mono">battleroyale/config_weapons.sql</code> was not present in the archive export, so weapons are shown with placeholder IDs. Updating <code class="font-mono">battleroyale.config_weapons</code> in Postgres automatically populates real names everywhere.
		</div>
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead>
					<tr>
						<th>ID</th>
						<th>Name</th>
						<th class="text-right">Kills</th>
						<th class="text-right">Headshots</th>
						<th class="text-right">HS %</th>
					</tr>
				</thead>
				<tbody>
					{#each data.brWeapons as bw}
						<tr>
							<td class="font-mono text-xs text-text-muted">#{bw.id}</td>
							<td class="font-medium">{bw.name}</td>
							<td class="text-right font-mono tabular-nums text-br">{formatNumber(bw.kills)}</td>
							<td class="text-right font-mono tabular-nums text-text-secondary">{formatNumber(bw.headshots)}</td>
							<td class="text-right font-mono tabular-nums">{bw.kills > 0 ? ((bw.headshots / bw.kills) * 100).toFixed(1) : '0.0'}%</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>
