<script lang="ts">
	import { goto } from '$app/navigation';
	import { Search, Trophy, Clock } from '@lucide/svelte';
	import SteamAvatar from '#lib/components/SteamAvatar.svelte';
	import RankBadge from '#lib/components/RankBadge.svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import { VIP_RANKS } from '#lib/data/vipRanks.ts';
	import {
		countryCodeToFlag,
		formatCurrency,
		formatDate,
		formatNumber,
		formatPlaytime
	} from '#lib/utils/format.ts';

	let { data } = $props();

	let q = $state('');
	let sort = $state('playtime');
	let rank = $state('');
	let country = $state('');

	$effect(() => {
		q = data.q;
		sort = data.sort;
		rank = data.rank !== null ? String(data.rank) : '';
		country = data.country;
	});

	const isBr = $derived(sort.startsWith('br_'));

	const sortOptions = [
		{ value: 'playtime', label: 'Flood: Playtime' },
		{ value: 'lastplayed', label: 'Flood: Last Active' },
		{ value: 'cash', label: 'Flood: Cash' },
		{ value: 'plvl', label: 'Flood: Level' },
		{ value: 'damage', label: 'Flood: Damage' },
		{ value: 'destroyed', label: 'Flood: Props Destroyed' },
		{ value: 'achcount', label: 'Flood: Achievements' },
		{ value: 'br_kills', label: 'BR: Kills' },
		{ value: 'br_roundswon', label: 'BR: Wins' },
		{ value: 'br_playtime', label: 'BR: Playtime' },
		{ value: 'br_kd', label: 'BR: K/D (10+ rounds)' }
	];

	function applyFilters(e?: SubmitEvent) {
		e?.preventDefault();
		const sp = new URLSearchParams();
		if (q.trim()) sp.set('q', q.trim());
		if (sort !== 'playtime') sp.set('sort', sort);
		if (rank !== '') sp.set('rank', rank);
		if (country.trim()) sp.set('country', country.trim().toUpperCase());
		goto(`/players${sp.toString() ? `?${sp.toString()}` : ''}`);
	}
</script>

<svelte:head>
	<title>Players — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
		<div>
			<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
				<Trophy class="h-6 w-6 text-brand" />
				Players &amp; Leaderboards
			</h1>
			<p class="text-sm text-text-secondary mt-1">
				Search by nickname, SteamID32, SteamID64, or Steam profile URL.
				{#if data.steamApiEnabled}Vanity URLs supported.{/if}
			</p>
		</div>
		<a href="/players?sort=lastplayed" class="btn btn-secondary text-xs">
			<Clock class="h-3.5 w-3.5" />
			Most Recent at Snapshot
		</a>
	</div>

	<form onsubmit={applyFilters} class="panel p-4 grid grid-cols-1 md:grid-cols-[1fr_200px_160px_100px_auto] gap-3 items-end">
		<div>
			<label for="player-q" class="block text-xs font-medium text-text-muted mb-1">Search</label>
			<div class="relative">
				<Search class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
				<input
					id="player-q"
					type="search"
					bind:value={q}
					placeholder="Nickname, STEAM_0:0:..., 7656119..."
					class="input-field w-full pl-8"
				/>
			</div>
		</div>
		<div>
			<label for="player-sort" class="block text-xs font-medium text-text-muted mb-1">Sort / Board</label>
			<select id="player-sort" bind:value={sort} onchange={() => applyFilters()} class="input-field w-full">
				{#each sortOptions as opt}
					<option value={opt.value}>{opt.label}</option>
				{/each}
			</select>
		</div>
		<div>
			<label for="player-rank" class="block text-xs font-medium text-text-muted mb-1">Rank</label>
			<select id="player-rank" bind:value={rank} onchange={() => applyFilters()} class="input-field w-full">
				<option value="">All Ranks</option>
				{#each Object.values(VIP_RANKS) as r}
					<option value={String(r.rank)}>{r.name}</option>
				{/each}
			</select>
		</div>
		<div>
			<label for="player-country" class="block text-xs font-medium text-text-muted mb-1">Country</label>
			<input id="player-country" type="text" maxlength="2" bind:value={country} placeholder="US" class="input-field w-full uppercase font-mono" />
		</div>
		<button type="submit" class="btn btn-primary">Filter</button>
	</form>

	<div class="panel overflow-hidden">
		<div class="overflow-x-auto">
			<table class="data-table">
				<thead>
					<tr>
						<th class="w-12">#</th>
						<th>Player</th>
						<th>Rank</th>
						{#if isBr}
							<th class="text-right">Kills</th>
							<th class="text-right">Deaths</th>
							<th class="text-right">K/D</th>
							<th class="text-right">Wins</th>
							<th class="text-right">BR Playtime</th>
						{:else}
							<th class="text-right">Level</th>
							<th class="text-right">Playtime</th>
							<th class="text-right">Cash</th>
							<th class="text-right">Damage</th>
							<th class="text-right">Ach.</th>
							<th class="text-right">Last Played</th>
						{/if}
					</tr>
				</thead>
				<tbody>
					{#if data.rows.length === 0}
						<tr>
							<td colspan="9" class="py-12 text-center text-text-muted">No matching players found.</td>
						</tr>
					{:else}
						{#each data.rows as p, idx}
							<tr>
								<td class="font-mono text-xs text-text-muted tabular-nums">
									{(data.page - 1) * data.pageSize + idx + 1}
								</td>
								<td>
									<div class="flex items-center gap-2.5 min-w-0">
										<SteamAvatar src={p.steamid64 ? data.avatars[p.steamid64] : null} alt={p.nick || 'Unknown'} size="sm" />
										<div class="min-w-0">
											{#if p.steamid64}
												<a href="/players/{p.steamid64}" class="font-medium text-text-primary hover:text-brand transition-colors">
													{#if p.nationality}<span class="mr-1" title={p.nationality}>{countryCodeToFlag(p.nationality)}</span>{/if}{p.nick || 'Unknown'}
												</a>
											{:else}
												<span class="font-medium text-text-secondary">{#if p.nationality}<span class="mr-1" title={p.nationality}>{countryCodeToFlag(p.nationality)}</span>{/if}{p.nick || 'Unknown'}</span>
											{/if}
											<div class="font-mono text-[11px] text-text-muted">{p.steamid}</div>
										</div>
										{#if p.isbanned}
											<span class="badge bg-danger/15 text-danger border-danger/30 text-[10px]">Banned</span>
										{/if}
									</div>
								</td>
								<td><RankBadge rank={p.viprank} short /></td>
								{#if isBr}
									<td class="text-right font-mono tabular-nums text-br">{formatNumber(p.br_kills)}</td>
									<td class="text-right font-mono tabular-nums text-text-secondary">{formatNumber(p.br_deaths)}</td>
									<td class="text-right font-mono tabular-nums">{Number(p.br_kd ?? 0).toFixed(2)}</td>
									<td class="text-right font-mono tabular-nums">{formatNumber(p.br_roundswon)}</td>
									<td class="text-right font-mono tabular-nums text-text-secondary">{formatPlaytime(p.br_playtime)}</td>
								{:else}
									<td class="text-right font-mono tabular-nums">{formatNumber(p.plvl)}</td>
									<td class="text-right font-mono tabular-nums text-brand">{formatPlaytime(p.playtime)}</td>
									<td class="text-right font-mono tabular-nums">{formatCurrency(p.cash)}</td>
									<td class="text-right font-mono tabular-nums text-text-secondary">{formatNumber(p.damage)}</td>
									<td class="text-right font-mono tabular-nums">{p.achcount}/73</td>
									<td class="text-right font-mono text-xs tabular-nums text-text-muted">{formatDate(p.lastplayed)}</td>
								{/if}
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	</div>

	<Pagination currentPage={data.page} hasNext={data.hasNext} />
</div>
