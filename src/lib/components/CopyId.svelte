<script lang="ts">
	import { Check, Copy } from '@lucide/svelte';

	interface Props {
		value: string;
		label?: string;
	}
	let { value, label }: Props = $props();
	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(value);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			// clipboard blocked in insecure context
		}
	}
</script>

<button
	type="button"
	onclick={copy}
	title="Click to copy {value}"
	class="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-bg-base px-2.5 py-1 font-mono text-xs text-text-secondary transition-colors hover:border-brand/50 hover:text-text-primary cursor-pointer"
>
	{#if label}
		<span class="text-text-muted">{label}:</span>
	{/if}
	<span>{value}</span>
	{#if copied}
		<Check class="h-3.5 w-3.5 text-brand" />
	{:else}
		<Copy class="h-3.5 w-3.5 opacity-60" />
	{/if}
</button>
