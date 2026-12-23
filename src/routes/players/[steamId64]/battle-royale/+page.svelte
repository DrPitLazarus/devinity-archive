<script lang="ts">
	import { Check, Eye, EyeOff } from '@lucide/svelte';
	import StatCard from '#lib/components/StatCard.svelte';
	import { formatBrItemName, formatDateTime, formatNumber } from '#lib/utils/format.ts';

	let { data } = $props();
	let revealHidden = $state(false);

	const base = $derived(`/players/${data.player.steamid64}/battle-royale`);
	const subTabs = [
		{ id: 'achievements', label: 'Achievements' },
		{ id: 'kills', label: 'Kills' },
		{ id: 'deaths', label: 'Deaths' },
		{ id: 'items', label: 'Items' },
		{ id: 'coins', label: 'Coin Log' }
	];
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div class="flex flex-wrap gap-1.5">
			{#each subTabs as st}
				<a
					href="{base}?tab={st.id}"
					class="btn text-xs py-1.5 px-3 {data.tab === st.id ? 'btn-primary' : 'btn-secondary'}"
				>
					{st.label}
				</a>
			{/each}
		</div>
		{#if data.tab === 'achievements'}
			<button type="button" onclick={() => (revealHidden = !revealHidden)} class="btn btn-secondary text-xs py-1.5 px-3">
				{#if revealHidden}<EyeOff class="h-3.5 w-3.5" /> Hide Spoilers{:else}<Eye class="h-3.5 w-3.5" /> Show Hidden{/if}
			</button>
		{/if}
	</div>

	{#if data.tab === 'achievements' && data.achievements}
		<p class="text-xs text-text-secondary">
			Unlocked <strong class="text-br">{data.achievements.filter((a) => a.unlocked).length}</strong> of {data.achievements.length} Battle Royale achievements.
		</p>
		<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
			{#each data.achievements as ach}
				<div class="panel p-3.5 space-y-1.5 {ach.unlocked ? 'border-br/35 bg-br/[0.04]' : 'opacity-85'}">
					<div class="flex items-center justify-between gap-2">
						<span class="font-medium text-sm">{ach.name}</span>
						{#if ach.unlocked}
							<span class="badge bg-br/15 text-br border-br/30 text-[10px]">
								<Check class="h-3 w-3" /> +{ach.exp} XP
							</span>
						{:else}
							<span class="text-[11px] font-mono tabular-nums text-text-muted">{ach.value} / {ach.goal}</span>
						{/if}
					</div>
					<p class="text-xs text-text-muted">
						{ach.hidden && !ach.unlocked && !revealHidden ? 'Hidden achievement' : ach.desc}
					</p>
					{#if !ach.unlocked}
						<div class="h-1.5 w-full rounded-full bg-bg-base overflow-hidden">
							<div class="h-full bg-br/80 rounded-full" style="width: {ach.progress}%"></div>
						</div>
					{/if}
				</div>
			{/each}
		</div>
	{:else if data.tab === 'kills' && data.combat}
		<div class="grid grid-cols-2 gap-3 max-w-md">
			<StatCard label="Total Kills" value={formatNumber(data.combat.killSummary.kills)} accent="br" />
			<StatCard label="Headshots" value={formatNumber(data.combat.killSummary.headshots)} />
		</div>
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
			<div class="panel overflow-hidden">
				<div class="px-4 py-3 border-b border-border-subtle font-semibold text-sm">Top Victims</div>
				<table class="data-table">
					<thead><tr><th>Player</th><th class="text-right">HS</th><th class="text-right">Kills</th></tr></thead>
					<tbody>
						{#if data.combat.playersKilled.length === 0}
							<tr><td colspan="3" class="py-8 text-center text-text-muted">No kills recorded.</td></tr>
						{:else}
							{#each data.combat.playersKilled as r}
								<tr>
									<td>
										{#if r.steamid64}<a href="/players/{r.steamid64}" class="hover:text-brand">{r.nick}</a>{:else}{r.nick}{/if}
									</td>
									<td class="text-right font-mono tabular-nums text-text-muted">{formatNumber(r.headshots)}</td>
									<td class="text-right font-mono tabular-nums text-br">{formatNumber(r.count)}</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
			<div class="panel overflow-hidden">
				<div class="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
					<span class="font-semibold text-sm">Kills by Weapon</span>
					<span class="text-[11px] text-text-muted">IDs (config missing)</span>
				</div>
				<table class="data-table">
					<thead><tr><th>Weapon</th><th class="text-right">HS</th><th class="text-right">Kills</th></tr></thead>
					<tbody>
						{#if data.combat.weaponsKills.length === 0}
							<tr><td colspan="3" class="py-8 text-center text-text-muted">No weapon kills recorded.</td></tr>
						{:else}
							{#each data.combat.weaponsKills as w}
								<tr>
									<td class="font-mono text-xs">{w.name}</td>
									<td class="text-right font-mono tabular-nums text-text-muted">{formatNumber(w.headshots)}</td>
									<td class="text-right font-mono tabular-nums text-br">{formatNumber(w.count)}</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>
	{:else if data.tab === 'deaths' && data.combat}
		<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
			<StatCard label="Total Deaths" value={formatNumber(data.combat.deathSummary.deaths)} accent="danger" />
			<StatCard label="Headshot" value={formatNumber(data.combat.deathSummary.headshot)} />
			<StatCard label="Teamkill" value={formatNumber(data.combat.deathSummary.teamkill)} />
			<StatCard label="Sphere" value={formatNumber(data.combat.deathSummary.spherekill)} />
			<StatCard label="World" value={formatNumber(data.combat.deathSummary.worldkill)} />
		</div>
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
			<div class="panel overflow-hidden">
				<div class="px-4 py-3 border-b border-border-subtle font-semibold text-sm">Killed Most By</div>
				<table class="data-table">
					<thead><tr><th>Player</th><th class="text-right">HS</th><th class="text-right">Deaths</th></tr></thead>
					<tbody>
						{#if data.combat.playersKilledBy.length === 0}
							<tr><td colspan="3" class="py-8 text-center text-text-muted">No deaths recorded.</td></tr>
						{:else}
							{#each data.combat.playersKilledBy as r}
								<tr>
									<td>
										{#if r.steamid64}<a href="/players/{r.steamid64}" class="hover:text-brand">{r.nick}</a>{:else}{r.nick}{/if}
									</td>
									<td class="text-right font-mono tabular-nums text-text-muted">{formatNumber(r.headshots)}</td>
									<td class="text-right font-mono tabular-nums text-danger">{formatNumber(r.count)}</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
			<div class="panel overflow-hidden">
				<div class="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
					<span class="font-semibold text-sm">Deaths by Weapon</span>
					<span class="text-[11px] text-text-muted">IDs (config missing)</span>
				</div>
				<table class="data-table">
					<thead><tr><th>Weapon</th><th class="text-right">HS</th><th class="text-right">Deaths</th></tr></thead>
					<tbody>
						{#if data.combat.weaponsKilledBy.length === 0}
							<tr><td colspan="3" class="py-8 text-center text-text-muted">No weapon deaths recorded.</td></tr>
						{:else}
							{#each data.combat.weaponsKilledBy as w}
								<tr>
									<td class="font-mono text-xs">{w.name}</td>
									<td class="text-right font-mono tabular-nums text-text-muted">{formatNumber(w.headshots)}</td>
									<td class="text-right font-mono tabular-nums text-danger">{formatNumber(w.count)}</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>
	{:else if data.tab === 'items' && data.items}
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead><tr><th>Item</th><th>Raw Slug</th><th class="text-right">Equipped</th></tr></thead>
				<tbody>
					{#if data.items.length === 0}
						<tr><td colspan="3" class="py-10 text-center text-text-muted">No Battle Royale items owned.</td></tr>
					{:else}
						{#each data.items as it}
							<tr>
								<td class="font-medium">{formatBrItemName(it.item)}</td>
								<td class="font-mono text-xs text-text-muted">{it.item}</td>
								<td class="text-right">{#if it.equipped}<Check class="h-4 w-4 text-br inline" />{/if}</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	{:else if data.tab === 'coins' && data.coinTx}
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead><tr><th>Date</th><th class="text-right">Amount</th><th class="text-right">Type</th><th>Comment</th></tr></thead>
				<tbody>
					{#if data.coinTx.length === 0}
						<tr><td colspan="4" class="py-10 text-center text-text-muted">No coin transactions found.</td></tr>
					{:else}
						{#each data.coinTx as tx}
							<tr>
								<td class="font-mono text-xs text-text-muted">{formatDateTime(tx.date)}</td>
								<td class="text-right font-mono tabular-nums {tx.amount >= 0 ? 'text-br' : 'text-danger'}">
									{tx.amount >= 0 ? '+' : ''}{formatNumber(tx.amount)}
								</td>
								<td class="text-right font-mono text-xs text-text-muted">#{tx.type}</td>
								<td class="text-xs text-text-secondary">{tx.comment || '—'}</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	{/if}
</div>
