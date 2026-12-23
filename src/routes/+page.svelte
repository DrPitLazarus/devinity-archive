<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		Users,
		Swords,
		BarChart3,
		Box,
		Crosshair,
		ShieldAlert,
		ShieldCheck,
		Music,
		Archive,
		Search,
		ArrowRight,
		Clock
	} from '@lucide/svelte';
	import StatCard from '#lib/components/StatCard.svelte';
	import { formatCompact, formatNumber, formatPlaytime } from '#lib/utils/format.ts';
	import { DPL_SNAPSHOT_DATE_LABEL, SNAPSHOT_DATE_LABEL } from '#lib/data/constants.ts';

	let { data } = $props();
	let searchInput = $state('');

	function handleSearch(e: SubmitEvent) {
		e.preventDefault();
		const q = searchInput.trim();
		if (!q) return;
		goto(`/players?q=${encodeURIComponent(q)}`);
	}

	const cards = $derived([
		{
			href: '/players',
			title: 'Players & Leaderboards',
			desc: data.overview
				? `${formatNumber(data.overview.totalPlayers)} Flood & ${formatNumber(data.overview.brPlayers)} Battle Royale profiles.`
				: 'Search by nickname, SteamID32, SteamID64, or Steam profile URL.',
			icon: Users,
			accent: 'text-brand bg-brand/10 border-brand/25'
		},
		{
			href: '/rounds',
			title: 'Round Browser',
			desc: data.overview
				? `Explore ${formatNumber(data.overview.totalRounds)} Flood rounds with full player, prop & weapon scoreboards.`
				: 'Browse per-round scoreboards, MVPs, props spawned, and weapon accuracy.',
			icon: Swords,
			accent: 'text-info bg-info/10 border-info/25'
		},
		{
			href: '/stats',
			title: 'Server Statistics',
			desc: data.overview
				? `Lifetime KPIs, event breakdowns & ${formatNumber(data.overview.serverStatsSnapshots)} historical snapshots (2017–2024).`
				: 'Historical server growth, event counts, round durations, and cash distributions.',
			icon: BarChart3,
			accent: 'text-brand bg-brand/10 border-brand/25'
		},
		{
			href: '/props',
			title: 'Prop Catalog & Trends',
			desc: data.overview
				? `203 props with stats, old catalog diffs & ${formatNumber(data.overview.propStatsSnapshots)} multi-year snapshots.`
				: 'Inspect prop prices, health, floatability, and usage trends over time.',
			icon: Box,
			accent: 'text-purple bg-purple/10 border-purple/25'
		},
		{
			href: '/weapons',
			title: 'Weapon Stats',
			desc: 'All 75 Flood weapons with damage, RPM, prices, shots, hits, and accuracy.',
			icon: Crosshair,
			accent: 'text-br bg-br/10 border-br/25'
		},
		{
			href: '/infractions/history',
			title: 'Infractions & Bans',
			desc: data.overview
				? `${formatNumber(data.overview.totalInfractions)} historic infractions and ${formatNumber(data.overview.totalBans)} snapshot bans.`
				: 'Search historic bans, kicks, warnings across Flood, BR, and Jailbreak.',
			icon: ShieldAlert,
			accent: 'text-danger bg-danger/10 border-danger/25'
		},
		{
			href: '/staff',
			title: 'Staff History',
			desc: 'Final snapshot staff alongside historical moderators and admins derived from logs.',
			icon: ShieldCheck,
			accent: 'text-info bg-info/10 border-info/25'
		},
		{
			href: '/songs',
			title: 'Songs & Requests',
			desc: data.overview
				? `${formatNumber(data.overview.totalSongs)} normal, ${formatNumber(data.overview.totalSummerSongs)} summer & ${formatNumber(data.overview.totalSongRequests)} archived requests.`
				: 'Browse archived playlists, votes, and 2016–2017 song moderation logs.',
			icon: Music,
			accent: 'text-purple bg-purple/10 border-purple/25'
		},
		{
			href: '/archive',
			title: 'Archive Provenance',
			desc: 'Loadscreen credits, export metadata, table row counts, and archive notes.',
			icon: Archive,
			accent: 'text-text-secondary bg-bg-elevated border-border-subtle'
		}
	]);
</script>

<svelte:head>
	<title>Devinity Archive — Flood &amp; Battle Royale (2013–2024)</title>
</svelte:head>

<div class="space-y-8">
	<section class="panel relative overflow-hidden p-6 sm:p-10">
		<div class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/10 blur-3xl"></div>
		<div class="relative max-w-2xl space-y-5">
			<div class="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
				<Clock class="h-3.5 w-3.5" />
				Frozen Snapshot · {SNAPSHOT_DATE_LABEL} (dpl trends through {DPL_SNAPSHOT_DATE_LABEL})
			</div>
			<h1 class="text-3xl sm:text-4xl font-bold tracking-tight">
				Devinity <span class="text-brand">Historical Archive</span>
			</h1>
			<p class="text-sm sm:text-base text-text-secondary leading-relaxed">
				Read-only preservation of Devinity's Garry's Mod Flood and Battle Royale databases — uniting player profiles, 269k+ rounds, moderation history, playlists, and over 7 years of server snapshots.
			</p>

			<form onsubmit={handleSearch} class="flex flex-col sm:flex-row gap-2.5 pt-1">
				<div class="relative flex-1">
					<Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
					<input
						type="search"
						bind:value={searchInput}
						placeholder="Search nickname, STEAM_0:X:Y, SteamID64, or Steam profile URL..."
						class="input-field w-full pl-9 py-2.5"
					/>
				</div>
				<button type="submit" class="btn btn-primary px-5 py-2.5">
					Find Player
					<ArrowRight class="h-4 w-4" />
				</button>
			</form>
		</div>
	</section>

	{#if data.overview}
		<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
			<StatCard
				label="Flood Players"
				value={formatCompact(data.overview.totalPlayers)}
				sub="{formatNumber(data.overview.playersLastYear)} active in final year"
				accent="brand"
			/>
			<StatCard
				label="Flood Rounds"
				value={formatNumber(data.overview.totalRounds)}
				sub="Avg {data.overview.avgRoundDuration}s fight phase"
			/>
			<StatCard
				label="Total Playtime"
				value={formatPlaytime(data.overview.totalPlaytimeSec).split(' ')[0]}
				sub="{formatCompact(data.overview.totalSessions)} sessions logged"
				accent="info"
			/>
			<StatCard
				label="Battle Royale Kills"
				value={formatCompact(data.overview.totalBrKills)}
				sub="{formatNumber(data.overview.brPlayers)} BR players"
				accent="br"
			/>
		</section>
	{/if}

	<section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
		{#each cards as card}
			<a
				href={card.href}
				class="panel group p-5 flex flex-col gap-3 transition-all hover:border-border-strong hover:bg-bg-elevated/70"
			>
				<div class="flex items-center justify-between">
					<div class="flex h-10 w-10 items-center justify-center rounded-lg border {card.accent}">
						<card.icon class="h-5 w-5" />
					</div>
					<ArrowRight class="h-4 w-4 text-text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand" />
				</div>
				<div>
					<h2 class="font-semibold text-text-primary">{card.title}</h2>
					<p class="mt-1 text-xs text-text-secondary leading-relaxed">{card.desc}</p>
				</div>
			</a>
		{/each}
	</section>
</div>
