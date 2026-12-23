<script lang="ts">
	interface Props {
		label: string;
		value: string | number;
		sub?: string;
		accent?: 'default' | 'brand' | 'br' | 'danger' | 'info';
	}
	let { label, value, sub, accent = 'default' }: Props = $props();

	const accentClass = $derived(
		accent === 'brand'
			? 'text-brand'
			: accent === 'br'
				? 'text-br'
				: accent === 'danger'
					? 'text-danger'
					: accent === 'info'
						? 'text-info'
						: 'text-text-primary'
	);
</script>

<div class="panel p-4 flex flex-col gap-1">
	<span class="text-xs font-medium uppercase tracking-wider text-text-muted">{label}</span>
	<span class="text-2xl font-semibold tabular-nums leading-tight {accentClass}">{value}</span>
	{#if sub}
		<span class="text-xs text-text-secondary">{sub}</span>
	{/if}
</div>
