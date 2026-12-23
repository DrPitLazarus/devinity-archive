<script lang="ts">
	import { formatNumber, formatCompact } from '#lib/utils/format.ts';

	interface Item {
		label: string;
		value: number;
	}

	interface Props {
		items: Item[];
		color?: string;
		horizontal?: boolean;
		compactValues?: boolean;
	}
	let { items, color = '#94cc4b', horizontal = true, compactValues = false }: Props = $props();

	const maxVal = $derived(Math.max(1, ...items.map((i) => i.value)));
</script>

{#if items.length === 0}
	<p class="text-sm text-text-muted py-6 text-center">No data available.</p>
{:else if horizontal}
	<div class="flex flex-col gap-2.5">
		{#each items as item}
			{const pct = $derived(Math.max(1.5, (item.value / maxVal) * 100))}
			<div class="grid grid-cols-[minmax(90px,135px)_1fr_auto] items-center gap-3 text-xs">
				<span class="truncate text-text-secondary" title={item.label}>{item.label}</span>
				<div class="h-3 rounded-full bg-bg-base overflow-hidden border border-border-subtle/50">
					<div
						class="h-full rounded-full transition-all duration-300"
						style="width: {pct}%; background-color: {color};"
					></div>
				</div>
				<span class="font-mono tabular-nums text-text-primary text-right min-w-[3.5rem]">
					{compactValues ? formatCompact(item.value) : formatNumber(item.value)}
				</span>
			</div>
		{/each}
	</div>
{:else}
	<div class="flex items-end gap-2 h-44 pt-4">
		{#each items as item}
			{const pct = $derived(Math.max(2, (item.value / maxVal) * 100))}
			<div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0">
				<span class="text-[11px] font-mono tabular-nums text-text-secondary">
					{formatCompact(item.value)}
				</span>
				<div
					class="w-full max-w-12 rounded-t-md transition-all duration-300"
					style="height: {pct}%; background-color: {color}; opacity: 0.9;"
					title="{item.label}: {formatNumber(item.value)}"
				></div>
				<span class="text-[11px] text-text-muted truncate w-full text-center" title={item.label}>
					{item.label}
				</span>
			</div>
		{/each}
	</div>
{/if}
