<script lang="ts">
	import { Check, Eye, EyeOff } from '@lucide/svelte';
	import { formatEventName } from '#lib/data/constants.ts';
	import { formatCurrency, formatDateTime, formatDuration, formatNumber } from '#lib/utils/format.ts';

	let { data } = $props();
	let revealHidden = $state(false);

	const base = $derived(`/players/${data.player.steamid64}/flood`);
	const subTabs = [
		{ id: 'achievements', label: 'Achievements' },
		{ id: 'props', label: 'Fav. Props' },
		{ id: 'weapons', label: 'Fav. Weapons' },
		{ id: 'owned', label: 'Owned Weapons' },
		{ id: 'rounds', label: 'Recent Rounds' },
		{ id: 'tokens', label: 'Token Log' }
	];

	const unlockedCount = $derived(data.achievements?.filter((a) => a.unlocked).length ?? 0);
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
		{:else if data.tab === 'props' || data.tab === 'weapons'}
			<div class="flex gap-1">
				<a href="{base}?tab={data.tab}&scope=recent" class="btn text-xs py-1 px-2.5 {data.scope === 'recent' ? 'btn-primary' : 'btn-secondary'}">Last 100 Rounds</a>
				<a href="{base}?tab={data.tab}&scope=lifetime" class="btn text-xs py-1 px-2.5 {data.scope === 'lifetime' ? 'btn-primary' : 'btn-secondary'}">Lifetime</a>
			</div>
		{/if}
	</div>

	{#if data.tab === 'achievements' && data.achievements}
		<p class="text-xs text-text-secondary">
			Unlocked <strong class="text-brand">{unlockedCount}</strong> of {data.achievements.length} Flood achievements.
		</p>
		<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
			{#each data.achievements as ach}
				<div class="panel p-3.5 flex items-center gap-3.5 {ach.unlocked ? 'border-brand/35 bg-brand/[0.04]' : 'opacity-85'}">
					<div class="relative h-11 w-11 shrink-0 flex items-center justify-center rounded-lg bg-bg-base border border-border-subtle">
						<img src="/archive/fmachievements/{ach.icon}.png" alt="" class="h-8 w-8 object-contain" loading="lazy" />
						{#if ach.pin}
							<img src="/archive/fmachievements/{ach.pin}.png" alt="" class="absolute -bottom-1 -right-1 h-4 w-4" loading="lazy" />
						{/if}
					</div>
					<div class="flex-1 min-w-0 space-y-1">
						<div class="flex items-center justify-between gap-2">
							<span class="font-medium text-sm truncate">{ach.name}</span>
							{#if ach.unlocked}
								<span class="badge bg-brand/15 text-brand border-brand/30 text-[10px]">
									<Check class="h-3 w-3" /> Unlocked
								</span>
							{:else}
								<span class="text-[11px] font-mono tabular-nums text-text-muted">
									{formatNumber(ach.value)} / {formatNumber(ach.goal)}
								</span>
							{/if}
						</div>
						<p class="text-xs text-text-muted truncate">
							{ach.hidden && !ach.unlocked && !revealHidden ? 'Hidden achievement' : ach.desc}
						</p>
						{#if !ach.unlocked}
							<div class="h-1.5 w-full rounded-full bg-bg-base overflow-hidden">
								<div class="h-full bg-brand/80 rounded-full" style="width: {ach.progress}%"></div>
							</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	{:else if data.tab === 'props' && data.props}
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead>
					<tr>
						<th>Prop</th>
						<th>Category</th>
						<th class="text-right">Rounds Used</th>
						<th class="text-right">Total Spawned</th>
					</tr>
				</thead>
				<tbody>
					{#if data.props.length === 0}
						<tr><td colspan="4" class="py-10 text-center text-text-muted">No prop records found.</td></tr>
					{:else}
						{#each data.props as row}
							<tr>
								<td class="font-medium"><a href="/props?highlight={row.prop}" class="hover:text-brand">{row.name}</a></td>
								<td class="text-xs text-text-muted">{row.cat || '—'}</td>
								<td class="text-right font-mono tabular-nums">{formatNumber(row.usecount)}</td>
								<td class="text-right font-mono tabular-nums text-brand">{formatNumber(row.spawned)}</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	{:else if data.tab === 'weapons' && data.favWeapons}
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead>
					<tr>
						<th>Weapon</th>
						<th class="text-right">Rounds Used</th>
						<th class="text-right">Accuracy</th>
						<th class="text-right">Hits</th>
						<th class="text-right">Shots</th>
					</tr>
				</thead>
				<tbody>
					{#if data.favWeapons.length === 0}
						<tr><td colspan="5" class="py-10 text-center text-text-muted">No weapon records found.</td></tr>
					{:else}
						{#each data.favWeapons as row}
							<tr>
								<td class="font-medium">{row.name}</td>
								<td class="text-right font-mono tabular-nums">{formatNumber(row.usecount)}</td>
								<td class="text-right font-mono tabular-nums text-brand">{row.accuracy}%</td>
								<td class="text-right font-mono tabular-nums text-text-secondary">{formatNumber(row.hits)}</td>
								<td class="text-right font-mono tabular-nums">{formatNumber(row.shots)}</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	{:else if data.tab === 'owned' && data.ownedWeapons}
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead>
					<tr>
						<th>Weapon</th>
						<th>Category</th>
						<th class="text-right">Price</th>
						<th class="text-right">Holstered</th>
					</tr>
				</thead>
				<tbody>
					{#if data.ownedWeapons.length === 0}
						<tr><td colspan="4" class="py-10 text-center text-text-muted">No owned weapons recorded.</td></tr>
					{:else}
						{#each data.ownedWeapons as w}
							<tr>
								<td class="font-medium">
									{w.name}
									{#if w.removed}<span class="ml-1 badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>{/if}
								</td>
								<td class="text-xs text-text-muted">{w.cat}</td>
								<td class="text-right font-mono tabular-nums">{formatCurrency(Math.max(0, w.price))}</td>
								<td class="text-right">{#if w.holstered}<Check class="h-4 w-4 text-brand inline" />{/if}</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	{:else if data.tab === 'rounds' && data.recentRounds}
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="data-table">
					<thead>
						<tr>
							<th>Round</th>
							<th>Date</th>
							<th>Server</th>
							<th>Event</th>
							<th class="text-right">Damage</th>
							<th class="text-right">Destroyed</th>
							<th class="text-right">HP</th>
							<th class="text-right">Net Cash</th>
							<th class="text-right">Alive</th>
						</tr>
					</thead>
					<tbody>
						{#if data.recentRounds.length === 0}
							<tr><td colspan="9" class="py-10 text-center text-text-muted">No recent round records.</td></tr>
						{:else}
							{#each data.recentRounds as r}
								{const profit = $derived(Number(r.moneyearned) - Number(r.moneyspent))}
								<tr>
									<td class="font-mono"><a href="/rounds/{r.round}" class="text-brand hover:underline">#{r.round}</a></td>
									<td class="font-mono text-xs text-text-muted">{formatDateTime(r.date)}</td>
									<td><span class="badge bg-bg-elevated border-border-subtle">{r.server}</span></td>
									<td class="text-xs">{formatEventName(r.event)}</td>
									<td class="text-right font-mono tabular-nums">{formatNumber(r.damage)}</td>
									<td class="text-right font-mono tabular-nums">{formatNumber(r.destroyed)}</td>
									<td class="text-right font-mono tabular-nums {r.health > 0 ? 'text-brand' : 'text-danger'}">{r.health}</td>
									<td class="text-right font-mono tabular-nums {profit >= 0 ? 'text-brand' : 'text-danger'}">{profit >= 0 ? '+' : ''}{formatNumber(profit)}</td>
									<td class="text-right font-mono tabular-nums text-text-muted">{formatDuration(r.alivetime)}</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>
	{:else if data.tab === 'tokens' && data.tokenTx}
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead>
					<tr>
						<th>Date</th>
						<th class="text-right">Change</th>
						<th class="text-right">Balance After</th>
						<th>Comment</th>
					</tr>
				</thead>
				<tbody>
					{#if data.tokenTx.length === 0}
						<tr><td colspan="4" class="py-10 text-center text-text-muted">No token transactions found.</td></tr>
					{:else}
						{#each data.tokenTx as tx}
							<tr>
								<td class="font-mono text-xs text-text-muted">{formatDateTime(tx.time)}</td>
								<td class="text-right font-mono tabular-nums {tx.amount >= 0 ? 'text-brand' : 'text-danger'}">
									{tx.amount >= 0 ? '+' : ''}{formatNumber(tx.amount)}
								</td>
								<td class="text-right font-mono tabular-nums">{formatNumber(tx.sum)}</td>
								<td class="text-xs text-text-secondary">{tx.comment || '—'}</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	{/if}
</div>
