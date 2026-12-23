<script lang="ts">
	import { page } from '$app/state';
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';

	interface Props {
		currentPage: number;
		hasNext: boolean;
		totalPages?: number | null;
	}
	let { currentPage, hasNext, totalPages = null }: Props = $props();

	function pageHref(target: number): string {
		const url = new URL(page.url.href);
		if (target <= 1) url.searchParams.delete('page');
		else url.searchParams.set('page', String(target));
		return `${url.pathname}${url.search}`;
	}
</script>

<div class="flex items-center justify-between gap-3 pt-4">
	<span class="text-xs text-text-muted tabular-nums">
		Page <strong class="text-text-secondary">{currentPage}</strong>{#if totalPages} of {totalPages}{/if}
	</span>
	<div class="flex items-center gap-2">
		{#if currentPage > 1}
			<a href={pageHref(currentPage - 1)} class="btn btn-secondary py-1.5 px-3 text-xs">
				<ChevronLeft class="h-3.5 w-3.5" />
				Previous
			</a>
		{:else}
			<span class="btn btn-secondary py-1.5 px-3 text-xs opacity-40 pointer-events-none">
				<ChevronLeft class="h-3.5 w-3.5" />
				Previous
			</span>
		{/if}

		{#if hasNext}
			<a href={pageHref(currentPage + 1)} class="btn btn-secondary py-1.5 px-3 text-xs">
				Next
				<ChevronRight class="h-3.5 w-3.5" />
			</a>
		{:else}
			<span class="btn btn-secondary py-1.5 px-3 text-xs opacity-40 pointer-events-none">
				Next
				<ChevronRight class="h-3.5 w-3.5" />
			</span>
		{/if}
	</div>
</div>
