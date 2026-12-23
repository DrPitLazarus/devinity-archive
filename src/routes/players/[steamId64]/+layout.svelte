<script lang="ts">
	import { page } from '$app/state';
	import { ExternalLink, ShieldAlert, Ban } from '@lucide/svelte';
	import SteamAvatar from '#lib/components/SteamAvatar.svelte';
	import RankBadge from '#lib/components/RankBadge.svelte';
	import CopyId from '#lib/components/CopyId.svelte';
	import {
		countryCodeToFlag,
		countryCodeToName,
		formatDate,
		formatNumber,
		formatPlaytime
	} from '#lib/utils/format.ts';

	let { data, children } = $props();

	const totalPlaytime = $derived(Number(data.player.playtime) + Number(data.br?.playtime ?? 0));
	const base = $derived(`/players/${data.player.steamid64}`);

	const tabs = $derived([
		{ href: base, label: 'Summary', exact: true },
		{ href: `${base}/flood`, label: 'Flood', exact: false },
		{ href: `${base}/battle-royale`, label: 'Battle Royale', exact: false },
		{ href: `${base}/activity`, label: 'Activity', exact: false }
	]);

	function tabActive(href: string, exact: boolean): boolean {
		return exact ? page.url.pathname === href : page.url.pathname.startsWith(href);
	}

	const hasSteamBans = $derived(
		Boolean(data.steamBans && (data.steamBans.NumberOfVACBans > 0 || data.steamBans.NumberOfGameBans > 0))
	);
</script>

<svelte:head>
	<title>{data.player.nick || 'Player'} — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<section class="panel p-5 sm:p-6">
		<div class="flex flex-col md:flex-row gap-5 justify-between">
			<div class="flex gap-4 min-w-0">
				<SteamAvatar src={data.steamProfile?.avatarfull} alt="{data.player.nick}'s avatar" size="lg" />
				<div class="min-w-0 space-y-2">
					<div class="flex flex-wrap items-center gap-2">
						<h1 class="text-2xl font-bold truncate">{data.player.nick || data.steamProfile?.personaname || 'Unknown'}</h1>
						<RankBadge rank={data.player.viprank} />
						{#if data.player.nationality}
							<span class="badge bg-bg-elevated border-border-subtle text-text-secondary">
								{countryCodeToFlag(data.player.nationality)} {countryCodeToName(data.player.nationality)}
							</span>
						{/if}
					</div>
					{#if data.steamProfile && data.steamProfile.personaname !== data.player.nick}
						<p class="text-xs text-text-muted">Current Steam name: <span class="text-text-secondary">{data.steamProfile.personaname}</span></p>
					{/if}
					<p class="text-sm italic text-text-secondary">
						{data.player.description ? `"${data.player.description}"` : 'No profile description set.'}
					</p>
					<div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted tabular-nums">
						<span>Joined {data.player.joined ? formatDate(data.player.joined) : 'before 2015-03-31'}</span>
						<span>•</span>
						<span>{formatPlaytime(totalPlaytime)} total playtime</span>
						<span>•</span>
						<span>{formatNumber(data.player.tokens)} tokens</span>
					</div>
				</div>
			</div>

			<div class="flex flex-col gap-2.5 md:items-end shrink-0">
				<div class="flex flex-wrap gap-2 md:justify-end">
					<CopyId label="ID64" value={data.player.steamid64} />
					<CopyId label="ID32" value={data.player.steamid} />
				</div>
				<div class="flex flex-wrap gap-2 md:justify-end">
					<a
						href="https://steamcommunity.com/profiles/{data.player.steamid64}"
						target="_blank"
						rel="noopener noreferrer"
						class="btn btn-secondary text-xs py-1.5 px-3"
					>
						Steam <ExternalLink class="h-3 w-3 opacity-70" />
					</a>
					{#if data.player.forum_id}
						<a
							href="https://devinity.org/members/{data.player.forum_id}"
							target="_blank"
							rel="noopener noreferrer"
							class="btn btn-secondary text-xs py-1.5 px-3"
							title="Historical Devinity forum link (may be offline)"
						>
							Forum #{data.player.forum_id} <ExternalLink class="h-3 w-3 opacity-70" />
						</a>
					{/if}
					{#if data.player.infraction_count > 0}
						<a
							href="/infractions/history?player={encodeURIComponent(data.player.steamid)}"
							class="btn btn-secondary text-xs py-1.5 px-3 text-danger border-danger/30 hover:bg-danger/10"
						>
							<ShieldAlert class="h-3.5 w-3.5" />
							{data.player.infraction_count} Infraction{data.player.infraction_count === 1 ? '' : 's'}
						</a>
					{/if}
					<a href="/rounds?player={encodeURIComponent(data.player.steamid)}" class="btn btn-secondary text-xs py-1.5 px-3">
						Rounds
					</a>
				</div>
			</div>
		</div>

		{#if data.currentBan}
			<div class="mt-4 rounded-lg border border-danger/35 bg-danger/10 px-4 py-3 text-sm flex items-start gap-3">
				<Ban class="h-5 w-5 text-danger shrink-0 mt-0.5" />
				<div class="space-y-0.5 min-w-0">
					<div class="font-semibold text-danger">
						Banned at snapshot ({data.currentBan.is_permanent ? 'Permanent' : `Until ${formatDate(data.currentBan.unban_at)}`})
					</div>
					<p class="text-text-secondary break-words">
						“{data.currentBan.clean_reason}” — by <span class="text-text-primary">{data.currentBan.clean_admin}</span>
						{#if data.currentBan.banned_at} on {formatDate(data.currentBan.banned_at)}{/if}
					</p>
				</div>
			</div>
		{/if}

		{#if hasSteamBans && data.steamBans}
			<div class="mt-3 rounded-lg border border-br/35 bg-br/10 px-4 py-2 text-xs text-br">
				Live Steam ban status:
				{#if data.steamBans.NumberOfVACBans > 0}{data.steamBans.NumberOfVACBans} VAC ban(s).{/if}
				{#if data.steamBans.NumberOfGameBans > 0}{data.steamBans.NumberOfGameBans} game ban(s).{/if}
				{data.steamBans.DaysSinceLastBan} day(s) since last ban.
			</div>
		{/if}
	</section>

	<nav class="flex gap-1.5 overflow-x-auto pb-1 border-b border-border-subtle" aria-label="Player sections">
		{#each tabs as tab}
			{const active = $derived(tabActive(tab.href, tab.exact))}
			<a
				href={tab.href}
				class="rounded-t-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap border-b-2 {active
					? 'border-brand text-brand bg-brand/5'
					: 'border-transparent text-text-secondary hover:text-text-primary hover:bg-bg-hover/40'}"
			>
				{tab.label}
			</a>
		{/each}
	</nav>

	{@render children()}
</div>
