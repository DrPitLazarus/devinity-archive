<script lang="ts">
	import { goto } from '$app/navigation';
	import { Swords } from '@lucide/svelte';
	import Pagination from '#lib/components/Pagination.svelte';
	import { FLOOD_EVENTS, FLOOD_SERVERS, formatEventName } from '#lib/data/constants.ts';
	import { formatDateTime, formatDuration, formatNumber } from '#lib/utils/format.ts';

	let { data } = $props();

	let server = $state('');
	let event = $state('');
	let endtype = $state('');
	let player = $state('');
	let beforeId = $state<string | number | null>('');
	let afterDate = $state('');
	let beforeDate = $state('');
	let minPlayers = $state<string | number | null>('');
	let maxPlayers = $state<string | number | null>('');
	let sort = $state('id_desc');
	let includeTest = $state(false);

	$effect(() => {
		server = data.filters.server;
		event = data.filters.event;
		endtype = data.filters.endtype;
		player = data.filters.player;
		beforeId = data.filters.beforeId;
		afterDate = data.filters.afterDate;
		beforeDate = data.filters.beforeDate;
		minPlayers = data.filters.minPlayers;
		maxPlayers = data.filters.maxPlayers;
		sort = data.filters.sort;
		includeTest = data.filters.includeTest;
	});

	function apply(e?: SubmitEvent) {
		e?.preventDefault();
		const sp = new URLSearchParams();
		if (server) sp.set('server', server);
		if (event) sp.set('event', event);
		if (endtype) sp.set('endtype', endtype);
		if (player.trim()) sp.set('player', player.trim());
		const beforeIdStr = String(beforeId ?? '').trim();
		const minPlayersStr = String(minPlayers ?? '').trim();
		const maxPlayersStr = String(maxPlayers ?? '').trim();
		if (beforeIdStr) sp.set('round', beforeIdStr);
		if (afterDate) sp.set('from', afterDate);
		if (beforeDate) sp.set('to', beforeDate);
		if (minPlayersStr !== '') sp.set('minPlayers', minPlayersStr);
		if (maxPlayersStr !== '') sp.set('maxPlayers', maxPlayersStr);
		if (sort !== 'id_desc') sp.set('sort', sort);
		if (includeTest) sp.set('test', '1');
		goto(`/rounds${sp.toString() ? `?${sp.toString()}` : ''}`);
	}
</script>

<svelte:head>
	<title>Rounds — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<Swords class="h-6 w-6 text-info" />
			Flood Round Browser
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			269,065 recorded Flood rounds from May 2019 to Oct 2024. Click any round for the full scoreboard, props, and weapons.
		</p>
	</div>

	<form onsubmit={apply} class="panel p-4 space-y-3">
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
			<div>
				<label for="rd-id" class="block text-xs font-medium text-text-muted mb-1">Max Round ID</label>
				<input id="rd-id" type="number" bind:value={beforeId} placeholder="e.g. 250000" class="input-field w-full" />
			</div>
			<div>
				<label for="rd-player" class="block text-xs font-medium text-text-muted mb-1">Player (SteamID / Exact Nick)</label>
				<input id="rd-player" type="text" bind:value={player} placeholder="STEAM_0:..." class="input-field w-full" />
			</div>
			<div>
				<label for="rd-server" class="block text-xs font-medium text-text-muted mb-1">Server</label>
				<select id="rd-server" bind:value={server} class="input-field w-full">
					<option value="">All Production Servers</option>
					{#each FLOOD_SERVERS as srv}
						<option value={srv}>{srv}</option>
					{/each}
				</select>
			</div>
			<div>
				<label for="rd-event" class="block text-xs font-medium text-text-muted mb-1">Event</label>
				<select id="rd-event" bind:value={event} class="input-field w-full">
					<option value="">All Events</option>
					{#each FLOOD_EVENTS as ev}
						<option value={ev.key}>{ev.label}</option>
					{/each}
				</select>
			</div>
			<div>
				<label for="rd-from" class="block text-xs font-medium text-text-muted mb-1">From Date</label>
				<input id="rd-from" type="date" bind:value={afterDate} class="input-field w-full" />
			</div>
			<div>
				<label for="rd-to" class="block text-xs font-medium text-text-muted mb-1">To Date</label>
				<input id="rd-to" type="date" bind:value={beforeDate} class="input-field w-full" />
			</div>
			<div>
				<label for="rd-end" class="block text-xs font-medium text-text-muted mb-1">End Type</label>
				<select id="rd-end" bind:value={endtype} class="input-field w-full">
					<option value="">Any</option>
					<option value="winner">Winner</option>
					<option value="timeup">Time Up</option>
				</select>
			</div>
			<div>
				<label for="rd-sort" class="block text-xs font-medium text-text-muted mb-1">Sort</label>
				<select id="rd-sort" bind:value={sort} class="input-field w-full">
					<option value="id_desc">Newest First</option>
					<option value="id_asc">Oldest First</option>
					<option value="duration_desc">Longest Duration</option>
					<option value="players_desc">Most Players</option>
					<option value="players_asc">Fewest Players</option>
				</select>
			</div>
			<div class="grid grid-cols-2 gap-2">
				<div>
					<label for="rd-min-ply" class="block text-xs font-medium text-text-muted mb-1">Min Players</label>
					<input id="rd-min-ply" type="number" min="0" max="1000" bind:value={minPlayers} placeholder="0" class="input-field w-full" />
				</div>
				<div>
					<label for="rd-max-ply" class="block text-xs font-medium text-text-muted mb-1">Max Players</label>
					<input id="rd-max-ply" type="number" min="0" max="1000" bind:value={maxPlayers} placeholder="Any" class="input-field w-full" />
				</div>
			</div>
		</div>
		<div class="flex flex-wrap items-center justify-between gap-3 pt-1">
			<label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
				<input type="checkbox" bind:checked={includeTest} class="accent-brand" /> Include TEST server rounds
			</label>
			<div class="flex gap-2">
				<a href="/rounds" class="btn btn-secondary text-xs">Reset</a>
				<button type="submit" class="btn btn-primary text-xs">Filter</button>
			</div>
		</div>
	</form>

	{#if data.playerNotFound}
		<div class="rounded-lg border border-br/40 bg-br/10 px-4 py-2.5 text-xs text-br">
			No player matched "{data.filters.player}". Try pasting their SteamID32 or SteamID64.
		</div>
	{/if}

	<div class="panel overflow-hidden">
		<div class="overflow-x-auto">
			<table class="data-table">
				<thead>
					<tr>
						<th>Round</th>
						<th>Date</th>
						<th>Server</th>
						<th>Event</th>
						<th>End Type</th>
						<th class="text-right">Players</th>
						<th class="text-right">Duration</th>
					</tr>
				</thead>
				<tbody>
					{#if data.rows.length === 0}
						<tr><td colspan="7" class="py-10 text-center text-text-muted">No rounds matched your filters.</td></tr>
					{:else}
						{#each data.rows as r}
							<tr>
								<td class="font-mono"><a href="/rounds/{r.id}" class="text-brand font-medium hover:underline">#{formatNumber(r.id)}</a></td>
								<td class="font-mono text-xs text-text-muted whitespace-nowrap">{formatDateTime(r.date)}</td>
								<td><span class="badge bg-bg-elevated border-border-subtle">{r.server}</span></td>
								<td class="text-xs">{formatEventName(r.event)}</td>
								<td class="text-xs text-text-muted capitalize">{r.endtype ?? '—'}</td>
								<td class="text-right font-mono tabular-nums">{r.playercount}</td>
								<td class="text-right font-mono tabular-nums text-text-secondary">{formatDuration(r.duration)}</td>
							</tr>
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	</div>

	<Pagination currentPage={data.page} hasNext={data.hasNext} />
</div>
