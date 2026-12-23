<script lang="ts">
	import { goto } from '$app/navigation';
	import Pagination from '#lib/components/Pagination.svelte';
	import { formatDate, formatDateTime } from '#lib/utils/format.ts';

	let { data } = $props();

	let player = $state('');
	let admin = $state('');
	let type = $state('');
	let cluster = $state('');
	let unban = $state('all');
	let dateFrom = $state('');
	let dateTo = $state('');
	let reason = $state('');
	let hideAc = $state(false);
	let hideVk = $state(false);
	let includeRemoved = $state(false);
	let useCurrentAdminNames = $state(false);
	let expanded = $state<number | null>(null);

	$effect(() => {
		player = data.filters.player;
		admin = data.filters.admin;
		type = data.filters.type;
		cluster = data.filters.cluster;
		unban = data.filters.unban;
		dateFrom = data.filters.dateFrom;
		dateTo = data.filters.dateTo;
		reason = data.filters.reason;
		hideAc = data.filters.hideAc;
		hideVk = data.filters.hideVk;
		includeRemoved = data.filters.includeRemoved;
	});

	const currentStaff = $derived(data.admins.filter((a) => a.current_viprank >= 5));
	const formerStaff = $derived(data.admins.filter((a) => a.current_viprank < 5));

	function apply(e?: SubmitEvent) {
		e?.preventDefault();
		const sp = new URLSearchParams();
		if (player.trim()) sp.set('player', player.trim());
		if (admin) sp.set('admin', admin);
		if (type) sp.set('type', type);
		if (cluster) sp.set('cluster', cluster);
		if (unban !== 'all') sp.set('unban', unban);
		if (dateFrom) sp.set('from', dateFrom);
		if (dateTo) sp.set('to', dateTo);
		if (reason.trim()) sp.set('reason', reason.trim());
		if (hideAc) sp.set('hideAc', '1');
		if (hideVk) sp.set('hideVk', '1');
		if (includeRemoved) sp.set('removed', '1');
		goto(`/infractions/history${sp.toString() ? `?${sp.toString()}` : ''}`);
	}

	function reset() {
		goto('/infractions/history');
	}

	function clusterBadge(c: string): string {
		if (c === 'flood') return 'FM';
		if (c === 'battleroyale') return 'BR';
		if (c === 'jailbreak') return 'JB';
		return c.toUpperCase();
	}
</script>

<div class="space-y-4">
	<form onsubmit={apply} class="panel p-4 space-y-3">
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
			<div>
				<label for="inf-player" class="block text-xs font-medium text-text-muted mb-1">Player / SteamID</label>
				<input id="inf-player" type="text" bind:value={player} placeholder="Nick or STEAM_0:..." class="input-field w-full" />
			</div>
			<div>
				<label for="inf-admin" class="block text-xs font-medium text-text-muted mb-1">Admin</label>
				<select id="inf-admin" bind:value={admin} class="input-field w-full">
					<option value="">All Admins</option>
					{#if currentStaff.length > 0}
						<optgroup label="Snapshot Staff">
							{#each currentStaff as a}
								<option value={a.steamid}>{a.nick} ({a.infraction_count})</option>
							{/each}
						</optgroup>
					{/if}
					{#if formerStaff.length > 0}
						<optgroup label="Former / Historical Staff">
							{#each formerStaff as a}
								<option value={a.steamid}>{a.nick} ({a.infraction_count})</option>
							{/each}
						</optgroup>
					{/if}
				</select>
			</div>
			<div>
				<label for="inf-type" class="block text-xs font-medium text-text-muted mb-1">Type</label>
				<select id="inf-type" bind:value={type} class="input-field w-full">
					<option value="">All Types</option>
					<option value="ban">Ban</option>
					<option value="kick">Kick</option>
					<option value="warning">Warning</option>
				</select>
			</div>
			<div>
				<label for="inf-cluster" class="block text-xs font-medium text-text-muted mb-1">Mode</label>
				<select id="inf-cluster" bind:value={cluster} class="input-field w-full">
					<option value="">All Modes</option>
					<option value="flood">Flood</option>
					<option value="battleroyale">Battle Royale</option>
					<option value="jailbreak">Jailbreak</option>
				</select>
			</div>
			<div>
				<label for="inf-unban" class="block text-xs font-medium text-text-muted mb-1">Ban Duration</label>
				<select id="inf-unban" bind:value={unban} class="input-field w-full">
					<option value="all">All</option>
					<option value="permanent">Permanent</option>
					<option value="timed">Active at Snapshot</option>
					<option value="expired">Expired</option>
				</select>
			</div>
			<div>
				<label for="inf-from" class="block text-xs font-medium text-text-muted mb-1">From Date</label>
				<input id="inf-from" type="date" bind:value={dateFrom} class="input-field w-full" />
			</div>
			<div>
				<label for="inf-to" class="block text-xs font-medium text-text-muted mb-1">To Date</label>
				<input id="inf-to" type="date" bind:value={dateTo} class="input-field w-full" />
			</div>
			<div>
				<label for="inf-reason" class="block text-xs font-medium text-text-muted mb-1">Reason Contains</label>
				<input id="inf-reason" type="text" bind:value={reason} placeholder="e.g. minging" class="input-field w-full" />
			</div>
		</div>

		<div class="flex flex-wrap items-center justify-between gap-3 pt-1">
			<div class="flex flex-wrap items-center gap-4 text-xs text-text-secondary">
				<label class="inline-flex items-center gap-1.5 cursor-pointer">
					<input type="checkbox" bind:checked={hideAc} class="accent-brand" /> Hide Anti-Cheat
				</label>
				<label class="inline-flex items-center gap-1.5 cursor-pointer">
					<input type="checkbox" bind:checked={hideVk} class="accent-brand" /> Hide VoteKick
				</label>
				<label class="inline-flex items-center gap-1.5 cursor-pointer">
					<input type="checkbox" bind:checked={includeRemoved} class="accent-brand" /> Include Removed
				</label>
				<label class="inline-flex items-center gap-1.5 cursor-pointer">
					<input type="checkbox" bind:checked={useCurrentAdminNames} class="accent-brand" /> Use Final Admin Nicks
				</label>
			</div>
			<div class="flex gap-2">
				<button type="button" onclick={reset} class="btn btn-secondary text-xs">Reset</button>
				<button type="submit" class="btn btn-primary text-xs">Apply Filters</button>
			</div>
		</div>
	</form>

	<div class="panel overflow-hidden">
		<div class="overflow-x-auto">
			<table class="data-table">
				<thead>
					<tr>
						<th>ID</th>
						<th>Player</th>
						<th>Type</th>
						<th>Mode</th>
						<th>Date</th>
						<th>Unban</th>
						<th>Admin</th>
						<th>Reason</th>
					</tr>
				</thead>
				<tbody>
					{#if data.rows.length === 0}
						<tr><td colspan="8" class="py-10 text-center text-text-muted">No matching infractions found.</td></tr>
					{:else}
						{#each data.rows as row}
							<tr class="cursor-pointer {row.removed ? 'opacity-55' : ''}" onclick={() => (expanded = expanded === row.id ? null : row.id)}>
								<td class="font-mono text-xs text-text-muted">#{row.id}</td>
								<td>
									{#if row.perpsteamid64}
										<a href="/players/{row.perpsteamid64}" onclick={(e) => e.stopPropagation()} class="font-medium hover:text-brand">
											{row.perpnick || 'Unknown'}
										</a>
									{:else}
										{row.perpnick || 'Unknown'}
									{/if}
								</td>
								<td>
									<span class="badge {row.type === 'ban'
										? 'bg-danger/15 text-danger border-danger/30'
										: row.type === 'kick'
											? 'bg-info/15 text-info border-info/30'
											: 'bg-br/15 text-br border-br/30'}">
										{row.type}
									</span>
								</td>
								<td><span class="badge bg-bg-elevated border-border-subtle">{clusterBadge(row.cluster)}</span></td>
								<td class="font-mono text-xs text-text-muted whitespace-nowrap">{formatDateTime(row.date)}</td>
								<td class="text-xs whitespace-nowrap">
									{#if row.type !== 'ban'}
										—
									{:else if row.is_permanent}
										<span class="text-danger font-medium">Permanent</span>
									{:else}
										<span class="text-text-muted">{formatDate(row.unbanat)}</span>
									{/if}
								</td>
								<td class="text-xs whitespace-nowrap">
									{#if row.adminsteamid64}
										<a href="/players/{row.adminsteamid64}" onclick={(e) => e.stopPropagation()} class="hover:text-brand">
											{useCurrentAdminNames && row.current_admin_nick ? row.current_admin_nick : row.adminnick}
										</a>
									{:else}
										<span class="text-text-muted">{row.adminnick}</span>
									{/if}
								</td>
								<td class="text-xs text-text-secondary max-w-xs truncate" title={row.clean_reason}>{row.clean_reason}</td>
							</tr>
							{#if expanded === row.id}
								<tr class="bg-bg-elevated/40">
									<td colspan="8" class="px-4 py-3 text-xs space-y-1">
										<div><strong>Full Reason:</strong> <span class="text-text-secondary">{row.reason}</span></div>
										<div class="flex flex-wrap gap-4 text-text-muted font-mono">
											<span>Perp: {row.perpsteamid}</span>
											<span>Admin: {row.adminsteamid}</span>
											{#if row.threadid}<span>Forum Thread #{row.threadid}</span>{/if}
											{#if row.removed}<span class="text-br">Marked removed</span>{/if}
										</div>
									</td>
								</tr>
							{/if}
						{/each}
					{/if}
				</tbody>
			</table>
		</div>
	</div>

	<Pagination currentPage={data.page} hasNext={data.hasNext} />
</div>
