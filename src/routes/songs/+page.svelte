<script lang="ts">
	import { Music, ExternalLink, ThumbsUp, ThumbsDown } from '@lucide/svelte';
	import { decodePhaseMask } from '#lib/data/constants.ts';
	import { formatDate, formatDateTime, formatDuration } from '#lib/utils/format.ts';

	let { data } = $props();
	let tab = $state<'normal' | 'summer' | 'requests' | 'logs'>('normal');
	let search = $state('');
	let showRemoved = $state(false);
	let reqStatus = $state<'all' | 'accepted' | 'onhold' | 'denied' | 'request'>('all');

	const activeList = $derived(
		(tab === 'summer' ? data.summerSongs : data.normalSongs).filter((s) => {
			if (!showRemoved && s.removed) return false;
			const q = search.trim().toLowerCase();
			if (q && !s.title.toLowerCase().includes(q) && !(s.uploader_nick ?? '').toLowerCase().includes(q) && !s.uploader.toLowerCase().includes(q)) return false;
			return true;
		})
	);

	const filteredRequests = $derived(
		data.requests.filter((r) => {
			if (reqStatus !== 'all' && r.status !== reqStatus) return false;
			const q = search.trim().toLowerCase();
			if (q && !r.songtitle.toLowerCase().includes(q) && !r.xf_name.toLowerCase().includes(q)) return false;
			return true;
		})
	);

	function statusClass(st: string): string {
		if (st === 'accepted') return 'bg-brand/15 text-brand border-brand/30';
		if (st === 'denied') return 'bg-danger/15 text-danger border-danger/30';
		if (st === 'onhold') return 'bg-br/15 text-br border-br/30';
		return 'bg-info/15 text-info border-info/30';
	}
</script>

<svelte:head>
	<title>Songs — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<Music class="h-6 w-6 text-purple" />
			Songs &amp; Requests Archive
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			Normal and Summer Flood playlists plus the 2016–2017 <code class="font-mono text-xs">songRequests</code> archive and moderation log.
		</p>
	</div>

	<div class="panel p-4 flex flex-wrap items-center justify-between gap-3">
		<div class="flex flex-wrap gap-1.5">
			<button type="button" onclick={() => (tab = 'normal')} class="btn text-xs py-1.5 px-3 {tab === 'normal' ? 'btn-primary' : 'btn-secondary'}">Normal ({data.normalSongs.length})</button>
			<button type="button" onclick={() => (tab = 'summer')} class="btn text-xs py-1.5 px-3 {tab === 'summer' ? 'btn-primary' : 'btn-secondary'}">Summer ({data.summerSongs.length})</button>
			<button type="button" onclick={() => (tab = 'requests')} class="btn text-xs py-1.5 px-3 {tab === 'requests' ? 'btn-primary' : 'btn-secondary'}">2016–17 Requests ({data.requests.length})</button>
			<button type="button" onclick={() => (tab = 'logs')} class="btn text-xs py-1.5 px-3 {tab === 'logs' ? 'btn-primary' : 'btn-secondary'}">Mod Log ({data.modLogs.length})</button>
		</div>
		<div class="flex flex-wrap items-center gap-3">
			{#if tab !== 'logs'}
				<input type="search" bind:value={search} placeholder="Search title or uploader..." class="input-field w-56 text-xs" />
			{/if}
			{#if tab === 'normal' || tab === 'summer'}
				<label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer">
					<input type="checkbox" bind:checked={showRemoved} class="accent-brand" /> Show Removed
				</label>
			{:else if tab === 'requests'}
				<select bind:value={reqStatus} class="input-field text-xs">
					<option value="all">All Statuses</option>
					<option value="accepted">Accepted</option>
					<option value="onhold">On Hold</option>
					<option value="request">Requested</option>
					<option value="denied">Denied</option>
				</select>
			{/if}
		</div>
	</div>

	{#if tab === 'normal' || tab === 'summer'}
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="data-table">
					<thead>
						<tr>
							<th>Title</th>
							<th class="text-right">Length</th>
							<th>Phases</th>
							<th>Added</th>
							<th>Uploader</th>
						</tr>
					</thead>
					<tbody>
						{#each activeList as s}
							<tr class={s.removed ? 'opacity-50' : ''}>
								<td>
									<a
										href="https://www.youtube.com/watch?v={encodeURIComponent(s.urlid)}"
										target="_blank"
										rel="noopener noreferrer"
										class="inline-flex items-center gap-1.5 font-medium hover:text-brand"
									>
										<span>{s.title}</span>
										<ExternalLink class="h-3 w-3 opacity-50 shrink-0" />
									</a>
									{#if s.removed}<span class="ml-1.5 badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>{/if}
								</td>
								<td class="text-right font-mono text-xs tabular-nums text-text-secondary">{formatDuration(s.length)}</td>
								<td>
									<div class="flex flex-wrap gap-1">
										{#each decodePhaseMask(s.autoplay_phases) as ph}
											<span class="badge bg-bg-elevated border-border-subtle text-[10px]">{ph}</span>
										{/each}
									</div>
								</td>
								<td class="font-mono text-xs text-text-muted whitespace-nowrap">{formatDate(s.added)}</td>
								<td class="text-xs whitespace-nowrap">
									{#if s.uploader_steam64}
										<a href="/players/{s.uploader_steam64}" class="hover:text-brand">{s.uploader_nick || s.uploader}</a>
									{:else}
										<span class="text-text-muted">{s.uploader}</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{:else if tab === 'requests'}
		<div class="panel overflow-hidden">
			<div class="overflow-x-auto">
				<table class="data-table">
					<thead>
						<tr>
							<th class="text-right">Score</th>
							<th>Title</th>
							<th>Status</th>
							<th>Phases</th>
							<th>Date</th>
							<th>Requester</th>
						</tr>
					</thead>
					<tbody>
						{#each filteredRequests as r}
							<tr>
								<td class="text-right whitespace-nowrap">
									<span class="font-mono font-semibold {r.score > 0 ? 'text-brand' : r.score < 0 ? 'text-danger' : 'text-text-muted'}">{r.score > 0 ? '+' : ''}{r.score}</span>
									<span class="ml-1.5 inline-flex items-center gap-1 text-[10px] text-text-muted font-mono">
										<ThumbsUp class="h-2.5 w-2.5" />{r.upvotes}
										<ThumbsDown class="h-2.5 w-2.5 ml-0.5" />{r.downvotes}
									</span>
								</td>
								<td>
									<a
										href="https://www.youtube.com/watch?v={encodeURIComponent(r.yt_vid)}"
										target="_blank"
										rel="noopener noreferrer"
										class="inline-flex items-center gap-1.5 font-medium hover:text-brand"
									>
										<span>{r.songtitle}</span>
										<ExternalLink class="h-3 w-3 opacity-50 shrink-0" />
									</a>
								</td>
								<td><span class="badge capitalize {statusClass(r.status)}">{r.status}</span></td>
								<td class="text-xs text-text-muted">{r.type_phase || '—'}</td>
								<td class="font-mono text-xs text-text-muted whitespace-nowrap">{formatDate(r.date)}</td>
								<td class="text-xs whitespace-nowrap">
									<a href="/players/{r.steamid}" class="hover:text-brand">{r.xf_name}</a>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</div>
	{:else}
		<div class="panel overflow-hidden">
			<table class="data-table">
				<thead><tr><th>Date</th><th>Moderator</th><th>Action</th></tr></thead>
				<tbody>
					{#each data.modLogs as l}
						<tr>
							<td class="font-mono text-xs text-text-muted whitespace-nowrap">{formatDateTime(l.date)}</td>
							<td class="text-sm font-medium">{l.xf_name}</td>
							<td class="text-xs text-text-secondary">{l.msg}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>
