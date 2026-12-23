<script lang="ts">
	import { ArrowLeft, Trophy } from '@lucide/svelte';
	import SteamAvatar from '#lib/components/SteamAvatar.svelte';
	import RankBadge from '#lib/components/RankBadge.svelte';
	import { formatEventName } from '#lib/data/constants.ts';
	import { countryCodeToFlag, formatDateTime, formatDuration, formatNumber } from '#lib/utils/format.ts';

	let { data } = $props();
	let selectedPly = $state<number | null>(null);

	const totalProps = $derived(data.props.reduce((acc, p) => acc + p.amount, 0));
	const survivors = $derived(data.players.filter((p) => p.health > 0));
	const topDamage = $derived([...data.players].sort((a, b) => b.damage - a.damage)[0] ?? null);
	const topDestroyed = $derived([...data.players].sort((a, b) => b.destroyed - a.destroyed)[0] ?? null);
	const topProfit = $derived(
		[...data.players].sort((a, b) => Number(b.moneyearned) - Number(b.moneyspent) - (Number(a.moneyearned) - Number(a.moneyspent)))[0] ?? null
	);

	function propsFor(ply: number) {
		return data.props.filter((p) => p.ply === ply);
	}
	function weaponsFor(ply: number) {
		return data.weapons.filter((w) => w.ply === ply);
	}
</script>

<svelte:head>
	<title>Round #{formatNumber(data.round.id)} — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<div class="space-y-3">
		<a href="/rounds" class="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-brand">
			<ArrowLeft class="h-3.5 w-3.5" /> Back to Round Browser
		</a>
		<div class="flex flex-wrap items-center gap-3">
			<h1 class="text-2xl sm:text-3xl font-bold font-mono">Round #{formatNumber(data.round.id)}</h1>
			<span class="badge bg-info/15 text-info border-info/30">{data.round.server}</span>
			<span class="badge bg-brand/15 text-brand border-brand/30">{formatEventName(data.round.event)}</span>
			{#if data.round.endtype}
				<span class="badge bg-bg-elevated border-border-subtle capitalize">{data.round.endtype}</span>
			{/if}
		</div>
		<div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary font-mono">
			<span>{formatDateTime(data.round.date)}</span>
			<span>•</span>
			<span>{data.players.length} players</span>
			<span>•</span>
			<span>{formatNumber(totalProps)} props</span>
			<span>•</span>
			<span>{formatDuration(data.round.duration)} fight</span>
		</div>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-4 gap-3">
		<div class="panel p-4 md:col-span-1 space-y-1.5">
			<span class="text-xs uppercase tracking-wider text-brand font-medium flex items-center gap-1.5">
				<Trophy class="h-3.5 w-3.5" />
				{data.round.endtype === 'winner' ? 'Winner(s)' : 'Survivor(s)'}
			</span>
			{#if survivors.length === 0}
				<span class="text-xs text-text-muted">None</span>
			{:else}
				<div class="flex flex-wrap gap-1.5">
					{#each survivors as s}
						<a href={s.steamid64 ? `/players/${s.steamid64}` : '#'} class="badge bg-brand/15 text-brand border-brand/30 hover:bg-brand/25">
							{s.nick}
						</a>
					{/each}
				</div>
			{/if}
		</div>
		{#if topDamage && topDamage.damage > 0}
			<div class="panel p-4">
				<div class="text-xs uppercase tracking-wider text-text-muted">Most Damage</div>
				<div class="font-semibold mt-0.5 truncate">{topDamage.nick}</div>
				<div class="font-mono text-sm text-br">{formatNumber(topDamage.damage)} dmg</div>
			</div>
		{/if}
		{#if topDestroyed && topDestroyed.destroyed > 0}
			<div class="panel p-4">
				<div class="text-xs uppercase tracking-wider text-text-muted">Most Destroyed</div>
				<div class="font-semibold mt-0.5 truncate">{topDestroyed.nick}</div>
				<div class="font-mono text-sm text-danger">{formatNumber(topDestroyed.destroyed)} props</div>
			</div>
		{/if}
		{#if topProfit}
			{const pval = $derived(Number(topProfit.moneyearned) - Number(topProfit.moneyspent))}
			{#if pval > 0}
				<div class="panel p-4">
					<div class="text-xs uppercase tracking-wider text-text-muted">Most Profit</div>
					<div class="font-semibold mt-0.5 truncate">{topProfit.nick}</div>
					<div class="font-mono text-sm text-brand">+${formatNumber(pval)}</div>
				</div>
			{/if}
		{/if}
	</div>

	<div class="panel overflow-hidden">
		<div class="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
			<h2 class="font-semibold text-sm">Scoreboard</h2>
			<span class="text-xs text-text-muted">Click a row to expand props &amp; weapons</span>
		</div>
		<div class="overflow-x-auto">
			<table class="data-table">
				<thead>
					<tr>
						<th>Player</th>
						<th>Rank (then)</th>
						<th class="text-right">Damage</th>
						<th class="text-right">Destroyed</th>
						<th class="text-right">Alive</th>
						<th class="text-right">Spent</th>
						<th class="text-right">Earned</th>
						<th class="text-right">HP</th>
						<th>Team</th>
					</tr>
				</thead>
				<tbody>
					{#each data.players as p}
						{const isOpen = $derived(selectedPly === p.ply)}
						<tr class="cursor-pointer {p.health === 0 ? 'opacity-75' : ''}" onclick={() => (selectedPly = isOpen ? null : p.ply)}>
							<td>
								<div class="flex items-center gap-2.5">
									<SteamAvatar src={p.steamid64 ? data.avatars[p.steamid64] : null} alt={p.nick} size="sm" />
									<div class="flex items-center gap-1.5 min-w-0">
										{#if p.nationality}<span>{countryCodeToFlag(p.nationality)}</span>{/if}
										{#if p.steamid64}
											<a href="/players/{p.steamid64}" onclick={(e) => e.stopPropagation()} class="font-medium hover:text-brand truncate">
												{p.nick}
											</a>
										{:else}
											<span class="truncate">{p.nick}</span>
										{/if}
										<span class="text-[10px] font-mono text-text-muted shrink-0">Lv.{p.curlvl}</span>
									</div>
								</div>
							</td>
							<td><RankBadge rank={p.curviprank} short /></td>
							<td class="text-right font-mono tabular-nums">{formatNumber(p.damage)}</td>
							<td class="text-right font-mono tabular-nums">{formatNumber(p.destroyed)}</td>
							<td class="text-right font-mono tabular-nums text-text-muted">{formatDuration(p.alivetime)}</td>
							<td class="text-right font-mono tabular-nums text-text-muted">${formatNumber(p.moneyspent)}</td>
							<td class="text-right font-mono tabular-nums text-brand">${formatNumber(p.moneyearned)}</td>
							<td class="text-right font-mono tabular-nums {p.health > 0 ? 'text-brand font-semibold' : 'text-danger'}">{p.health}</td>
							<td class="text-xs text-text-muted">{p.teamname ?? '—'}</td>
						</tr>
						{#if isOpen}
							{const pProps = $derived(propsFor(p.ply))}
							{const pWeps = $derived(weaponsFor(p.ply))}
							<tr class="bg-bg-elevated/40">
								<td colspan="9" class="p-4">
									<div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
										<div class="space-y-2">
											<h3 class="font-semibold text-text-primary">Props Spawned ({pProps.reduce((a, x) => a + x.amount, 0)})</h3>
											{#if pProps.length === 0}
												<p class="text-text-muted">No props recorded.</p>
											{:else}
												<div class="flex flex-wrap gap-1.5">
													{#each pProps as pr}
														<span class="badge bg-bg-base border-border-subtle">
															<span class="font-mono text-brand">{pr.amount}×</span> {pr.name}
														</span>
													{/each}
												</div>
											{/if}
										</div>
										<div class="space-y-2">
											<h3 class="font-semibold text-text-primary">Weapons Used ({pWeps.length})</h3>
											{#if pWeps.length === 0}
												<p class="text-text-muted">No weapon shots recorded.</p>
											{:else}
												<table class="data-table text-xs">
													<thead><tr><th>Weapon</th><th class="text-right">Hits</th><th class="text-right">Shots</th><th class="text-right">Acc</th></tr></thead>
													<tbody>
														{#each pWeps as w}
															<tr>
																<td>{w.name}</td>
																<td class="text-right font-mono">{w.hits}</td>
																<td class="text-right font-mono">{w.shots}</td>
																<td class="text-right font-mono text-brand">{w.shots > 0 ? Math.round((w.hits / w.shots) * 100) : 0}%</td>
															</tr>
														{/each}
													</tbody>
												</table>
											{/if}
										</div>
									</div>
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>
