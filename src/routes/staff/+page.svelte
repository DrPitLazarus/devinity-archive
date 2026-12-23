<script lang="ts">
	import { ShieldCheck } from '@lucide/svelte';
	import SteamAvatar from '#lib/components/SteamAvatar.svelte';
	import RankBadge from '#lib/components/RankBadge.svelte';
	import { countryCodeToFlag, formatDate, formatNumber } from '#lib/utils/format.ts';

	let { data } = $props();
</script>

<svelte:head>
	<title>Staff — Devinity Archive</title>
</svelte:head>

<div class="space-y-8">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<ShieldCheck class="h-6 w-6 text-info" />
			Staff &amp; Moderation History
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			Final snapshot staff plus former staff derived from infraction logs and historical round ranks.
		</p>
	</div>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Final Snapshot Staff ({data.snapshotStaff.length})</h2>
		{#if data.snapshotStaff.length === 0}
			<p class="panel p-6 text-sm text-text-muted">No staff records found in the snapshot.</p>
		{:else}
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
				{#each data.snapshotStaff as s}
					<a
						href={s.steamid64 ? `/players/${s.steamid64}` : '#'}
						class="panel p-4 flex items-center gap-3.5 transition-colors hover:border-border-strong hover:bg-bg-elevated/70"
					>
						<SteamAvatar src={s.steamid64 ? data.avatars[s.steamid64] : null} alt={s.nick} size="md" />
						<div class="min-w-0 flex-1 space-y-1">
							<div class="flex items-center gap-1.5 min-w-0">
								{#if s.nationality}<span>{countryCodeToFlag(s.nationality)}</span>{/if}
								<span class="font-semibold truncate">{s.nick}</span>
							</div>
							<div class="flex items-center gap-2">
								<RankBadge rank={s.current_viprank} short />
								<span class="text-[11px] font-mono text-text-muted">{formatNumber(s.infraction_count)} actions</span>
							</div>
						</div>
					</a>
				{/each}
			</div>
		{/if}
	</section>

	<section class="space-y-3">
		<h2 class="text-lg font-semibold">Historical Staff ({data.historicalStaff.length})</h2>
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="data-table">
					<thead>
						<tr>
							<th>Staff Member</th>
							<th>Peak Recorded Rank</th>
							<th class="text-right">Infractions Issued</th>
							<th class="text-right">First Seen</th>
							<th class="text-right">Last Seen</th>
						</tr>
					</thead>
					<tbody>
						{#if data.historicalStaff.length === 0}
							<tr><td colspan="5" class="py-10 text-center text-text-muted">No historical staff records.</td></tr>
						{:else}
							{#each data.historicalStaff as s}
								<tr>
									<td>
										<div class="flex items-center gap-2.5">
											<SteamAvatar src={s.steamid64 ? data.avatars[s.steamid64] : null} alt={s.nick} size="sm" />
											<div class="min-w-0">
												{#if s.steamid64}
													<a href="/players/{s.steamid64}" class="font-medium hover:text-brand">
														{#if s.nationality}<span class="mr-1">{countryCodeToFlag(s.nationality)}</span>{/if}{s.nick}
													</a>
												{:else}
													<span>{s.nick}</span>
												{/if}
												<div class="font-mono text-[11px] text-text-muted">{s.steamid}</div>
											</div>
										</div>
									</td>
									<td>
										{#if s.peak_viprank >= 5}
											<RankBadge rank={s.peak_viprank} />
										{:else}
											<span class="text-xs text-text-muted">Former Staff (infraction log)</span>
										{/if}
									</td>
									<td class="text-right font-mono tabular-nums">{formatNumber(s.infraction_count)}</td>
									<td class="text-right font-mono text-xs text-text-muted">{formatDate(s.first_seen)}</td>
									<td class="text-right font-mono text-xs text-text-muted">{formatDate(s.last_seen)}</td>
								</tr>
							{/each}
						{/if}
					</tbody>
				</table>
			</div>
		</div>
	</section>
</div>
