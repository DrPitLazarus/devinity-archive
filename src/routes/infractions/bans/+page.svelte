<script lang="ts">
	import { goto } from '$app/navigation';
	import Pagination from '#lib/components/Pagination.svelte';
	import { formatDate, formatDateTime, formatNumber } from '#lib/utils/format.ts';
	import { parseAdminLabel } from '#lib/utils/steamId.ts';

	let { data } = $props();
	let q = $state('');
	let unban = $state('all');
	let hideAc = $state(false);
	let expanded = $state<string | null>(null);

	$effect(() => {
		q = data.q;
		unban = data.unban;
		hideAc = data.hideAntiCheat;
	});

	function apply(e?: SubmitEvent) {
		e?.preventDefault();
		const sp = new URLSearchParams();
		if (q.trim()) sp.set('q', q.trim());
		if (unban !== 'all') sp.set('unban', unban);
		if (hideAc) sp.set('hideAc', '1');
		goto(`/infractions/bans${sp.toString() ? `?${sp.toString()}` : ''}`);
	}
</script>

<div class="space-y-4">
	<form onsubmit={apply} class="panel p-4 flex flex-wrap items-end gap-3">
		<div class="flex-1 min-w-52">
			<label for="ban-q" class="block text-xs font-medium text-text-muted mb-1">Search Player / SteamID / Reason</label>
			<input id="ban-q" type="search" bind:value={q} placeholder="Search bans..." class="input-field w-full" />
		</div>
		<div>
			<label for="ban-unban" class="block text-xs font-medium text-text-muted mb-1">Duration</label>
			<select id="ban-unban" bind:value={unban} onchange={() => apply()} class="input-field">
				<option value="all">All</option>
				<option value="permanent">Permanent</option>
				<option value="timed">Timed</option>
			</select>
		</div>
		<label class="inline-flex items-center gap-2 text-xs text-text-secondary pb-2 cursor-pointer">
			<input type="checkbox" bind:checked={hideAc} onchange={() => apply()} class="accent-brand" />
			Hide Anti-Cheat
		</label>
		<button type="submit" class="btn btn-primary">Filter</button>
	</form>

	<p class="text-xs text-text-muted">{formatNumber(data.total)} ban record(s) in the snapshot `bans` table.</p>

	<div class="panel overflow-hidden">
		<div class="overflow-x-auto">
			<table class="data-table">
				<thead>
					<tr>
						<th>Player</th>
						<th>Status</th>
						<th>Banned On</th>
						<th>Admin</th>
						<th>Reason</th>
					</tr>
				</thead>
				<tbody>
					{#if data.rows.length === 0}
						<tr><td colspan="5" class="py-10 text-center text-text-muted">No matching bans.</td></tr>
					{:else}
						{#each data.rows as b}
							{const admin = $derived(parseAdminLabel(b.clean_admin))}
							<tr class="cursor-pointer" onclick={() => (expanded = expanded === b.steamid ? null : b.steamid)}>
								<td>
									{#if b.steamid64}
										<a href="/players/{b.steamid64}" onclick={(e) => e.stopPropagation()} class="font-medium hover:text-brand">
											{b.name || 'Unknown'}
										</a>
									{:else}
										<span class="font-medium">{b.name || 'Unknown'}</span>
									{/if}
									<div class="font-mono text-[11px] text-text-muted">{b.steamid}</div>
								</td>
								<td>
									{#if b.is_permanent}
										<span class="badge bg-danger/15 text-danger border-danger/30">Permanent</span>
									{:else}
										<span class="badge bg-br/15 text-br border-br/30">Until {formatDate(b.unban_at)}</span>
									{/if}
								</td>
								<td class="font-mono text-xs text-text-muted whitespace-nowrap">{formatDateTime(b.banned_at)}</td>
								<td class="text-xs whitespace-nowrap">
									{#if admin.steamId64}
										<a href="/players/{admin.steamId64}" onclick={(e) => e.stopPropagation()} class="hover:text-brand">{admin.name}</a>
									{:else}
										<span class="text-text-secondary">{admin.name}</span>
									{/if}
								</td>
								<td class="text-xs text-text-secondary max-w-xs truncate" title={b.clean_reason}>{b.clean_reason}</td>
							</tr>
							{#if expanded === b.steamid}
								<tr class="bg-bg-elevated/40">
									<td colspan="5" class="px-4 py-3 text-xs space-y-1">
										<div><strong class="text-text-primary">Full Reason:</strong> <span class="text-text-secondary">{b.reason}</span></div>
										{#if b.infraction_id}
											<div class="text-text-muted">Infraction ID: <span class="font-mono">#{b.infraction_id}</span></div>
										{/if}
										{#if b.modified_admin}
											<div class="text-text-muted">Modified by <span class="font-mono">{b.modified_admin}</span></div>
										{/if}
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
