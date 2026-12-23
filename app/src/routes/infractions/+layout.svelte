<script lang="ts">
	import { page } from '$app/state';
	import { ShieldAlert } from '@lucide/svelte';

	let { children } = $props();
</script>

<svelte:head>
	<title>Infractions — Devinity Archive</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
			<ShieldAlert class="h-6 w-6 text-danger" />
			Infractions &amp; Bans
		</h1>
		<p class="text-sm text-text-secondary mt-1">
			Browse archived bans, kicks, and warnings across Flood, Battle Royale, and Jailbreak.
		</p>
	</div>

	<div class="flex gap-1.5 border-b border-border-subtle pb-1">
		<a
			href="/infractions/history"
			class="rounded-t-lg px-4 py-2 text-sm font-medium border-b-2 transition-colors {page.url.pathname.includes('/history')
				? 'border-brand text-brand bg-brand/5'
				: 'border-transparent text-text-secondary hover:text-text-primary'}"
		>
			History
		</a>
		<a
			href="/infractions/bans"
			class="rounded-t-lg px-4 py-2 text-sm font-medium border-b-2 transition-colors {page.url.pathname.includes('/bans')
				? 'border-danger text-danger bg-danger/5'
				: 'border-transparent text-text-secondary hover:text-text-primary'}"
		>
			Snapshot Bans
		</a>
	</div>

	{@render children()}
</div>
