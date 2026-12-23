<script lang="ts">
	import { goto } from '$app/navigation';
	import { Search } from '@lucide/svelte';
	import RankBadge from './RankBadge.svelte';

	let query = $state('');
	let results = $state<{ id: number; nick: string; steamid: string; steamid64: string; viprank: number }[]>([]);
	let open = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	function onInput() {
		clearTimeout(timer);
		const q = query.trim();
		if (q.length < 2) {
			results = [];
			open = false;
			return;
		}
		timer = setTimeout(async () => {
			try {
				const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
				if (res.ok) {
					results = await res.json();
					open = results.length > 0;
				}
			} catch {
				results = [];
			}
		}, 180);
	}

	function submit(e: SubmitEvent) {
		e.preventDefault();
		const q = query.trim();
		if (!q) return;
		open = false;
		goto(`/players?q=${encodeURIComponent(q)}`);
	}
</script>

<div class="relative w-full max-w-xs">
	<form onsubmit={submit} class="relative">
		<Search class="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
		<input
			type="search"
			bind:value={query}
			oninput={onInput}
			onfocus={() => (open = results.length > 0)}
			onblur={() => setTimeout(() => (open = false), 150)}
			placeholder="Search player or SteamID..."
			class="input-field w-full pl-8 pr-3 py-1.5 text-xs"
			aria-label="Search players"
		/>
	</form>
	{#if open && results.length > 0}
		<div class="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-border-strong bg-bg-elevated shadow-2xl">
			{#each results as r}
				<a
					href="/players/{r.steamid64}"
					onclick={() => {
						open = false;
						query = '';
					}}
					class="flex items-center justify-between gap-2 px-3 py-2 text-xs hover:bg-bg-hover transition-colors border-b border-border-subtle/50 last:border-none"
				>
					<div class="min-w-0">
						<div class="truncate font-medium text-text-primary">{r.nick || 'Unknown'}</div>
						<div class="font-mono text-[10px] text-text-muted">{r.steamid}</div>
					</div>
					{#if r.viprank > 0}
						<RankBadge rank={r.viprank} short />
					{/if}
				</a>
			{/each}
			<a
				href="/players?q={encodeURIComponent(query.trim())}"
				onclick={() => (open = false)}
				class="block bg-bg-surface px-3 py-1.5 text-center text-[11px] font-medium text-brand hover:bg-bg-hover"
			>
				See all results for "{query.trim()}"
			</a>
		</div>
	{/if}
</div>
