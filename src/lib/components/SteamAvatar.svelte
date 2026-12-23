<script lang="ts">
	interface Props {
		src?: string | null;
		alt: string;
		size?: 'sm' | 'md' | 'lg';
		class?: string;
	}
	let { src, alt, size = 'md', class: className = '' }: Props = $props();
	let failed = $state(false);

	const effectiveSrc = $derived(!failed && src ? src : '/archive/unknown.png');
	const sizeClass = $derived(
		size === 'sm' ? 'h-9 w-9 rounded-lg' : size === 'lg' ? 'h-24 w-24 rounded-2xl' : 'h-12 w-12 rounded-xl'
	);
</script>

<img
	src={effectiveSrc}
	{alt}
	loading="lazy"
	onerror={() => (failed = true)}
	class="{sizeClass} object-cover bg-bg-elevated border border-border-subtle shrink-0 {className}"
/>
