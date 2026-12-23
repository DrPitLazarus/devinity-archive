<script lang="ts">
	import '../app.css';
	import { navigating, page } from '$app/state';
	import { Menu, X } from '@lucide/svelte';
	import GlobalSearch from '#lib/components/GlobalSearch.svelte';

	let { data, children } = $props();
	let mobileOpen = $state(false);

	const navLinks = [
		{ href: '/players', label: 'Players' },
		{ href: '/rounds', label: 'Rounds' },
		{ href: '/stats', label: 'Stats' },
		{ href: '/props', label: 'Props' },
		{ href: '/weapons', label: 'Weapons' },
		{ href: '/infractions/history', match: '/infractions', label: 'Infractions' },
		{ href: '/staff', label: 'Staff' },
		{ href: '/songs', label: 'Songs' },
		{ href: '/archive', label: 'Archive' }
	];

	function isActive(href: string, match?: string): boolean {
		const target = match ?? href;
		return page.url.pathname === target || page.url.pathname.startsWith(`${target}/`);
	}
</script>

<svelte:head>
	<title>Devinity Archive</title>
	<meta name="description" content="Historical archive of Devinity Garry's Mod Flood & Battle Royale servers (2013–2024)." />
</svelte:head>

<div class="min-h-dvh flex flex-col">
	{#if navigating.to}
		<div class="fixed inset-x-0 top-0 z-50 h-0.5 bg-brand/25 overflow-hidden" aria-hidden="true">
			<div class="h-full w-1/3 bg-brand animate-pulse"></div>
		</div>
	{/if}
	<header class="sticky top-0 z-40 border-b border-border-subtle bg-bg-base/85 backdrop-blur-md">
		<div class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
			<div class="flex items-center gap-6 min-w-0">
				<a href="/" class="flex items-center gap-2.5 shrink-0 group">
					<img src="/archive/devinity_logo_full_white.svg" alt="Devinity" class="h-6 w-auto opacity-95 group-hover:opacity-100 transition-opacity" />
					<span class="rounded border border-brand/30 bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
						Archive
					</span>
				</a>

				<nav class="hidden lg:flex items-center gap-1" aria-label="Primary">
					{#each navLinks as link}
						{const active = $derived(isActive(link.href, link.match))}
						<a
							href={link.href}
							class="rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors {active
								? 'bg-bg-elevated text-brand'
								: 'text-text-secondary hover:bg-bg-hover/60 hover:text-text-primary'}"
						>
							{link.label}
						</a>
					{/each}
				</nav>
			</div>

			<div class="hidden sm:flex items-center gap-3 flex-1 justify-end max-w-xs">
				<GlobalSearch />
			</div>

			<button
				type="button"
				onclick={() => (mobileOpen = !mobileOpen)}
				class="lg:hidden btn btn-ghost p-2"
				aria-label="Toggle menu"
			>
				{#if mobileOpen}
					<X class="h-5 w-5" />
				{:else}
					<Menu class="h-5 w-5" />
				{/if}
			</button>
		</div>

		{#if mobileOpen}
			<div class="lg:hidden border-t border-border-subtle bg-bg-surface px-4 py-3 space-y-3">
				<GlobalSearch />
				<nav class="grid grid-cols-2 gap-1.5">
					{#each navLinks as link}
						{const active = $derived(isActive(link.href, link.match))}
						<a
							href={link.href}
							onclick={() => (mobileOpen = false)}
							class="rounded-md px-3 py-2 text-sm font-medium {active
								? 'bg-bg-elevated text-brand'
								: 'text-text-secondary hover:bg-bg-hover'}"
						>
							{link.label}
						</a>
					{/each}
				</nav>
			</div>
		{/if}
	</header>

	<main class="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
		{#if !data.dbConfigured && page.url.pathname !== '/archive'}
			<div class="mb-6 rounded-lg border border-br/40 bg-br/10 px-4 py-3 text-sm text-br">
				<strong>DATABASE_URL is not configured.</strong> Set <code class="font-mono text-xs bg-bg-base/60 px-1.5 py-0.5 rounded">DATABASE_URL</code> (pointing to your read-only <code class="font-mono text-xs">devinity_reader</code> role) to load archived data.
			</div>
		{/if}
		{@render children()}
	</main>

	<footer class="border-t border-border-subtle bg-bg-surface/40 mt-10">
		<div class="mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl px-4 sm:px-6 py-4 text-xs text-text-muted">
			<span>Devinity Historical Archive · Read-only snapshot ({data.snapshotDateLabel})</span>
			<div class="flex items-center gap-4">
				<span>Flood &amp; Battle Royale · 2013–2024</span>
				<a href="/archive" class="hover:text-text-primary transition-colors">Provenance</a>
			</div>
		</div>
	</footer>
</div>
