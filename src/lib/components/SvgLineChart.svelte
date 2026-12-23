<script lang="ts">
	import { formatCompact, formatNumber } from '#lib/utils/format.ts';

	interface Point {
		label: string;
		value: number;
	}

	interface Props {
		points: Point[];
		color?: string;
		height?: number;
		unit?: string;
	}

	let { points, color = '#94cc4b', height = 190, unit = '' }: Props = $props();

	const width = 760;
	const padLeft = 56;
	const padRight = 14;
	const padTop = 14;
	const padBottom = 28;
	const plotW = $derived(width - padLeft - padRight);
	const plotH = $derived(height - padTop - padBottom);

	const minVal = $derived(points.length ? Math.min(...points.map((p) => p.value)) : 0);
	const maxVal = $derived(points.length ? Math.max(...points.map((p) => p.value)) : 1);
	const yMin = $derived(minVal > 0 && minVal / Math.max(1, maxVal) > 0.65 ? Math.floor(minVal * 0.95) : 0);
	const yRange = $derived(Math.max(1, maxVal - yMin));

	function xPos(idx: number): number {
		if (points.length <= 1) return padLeft + plotW / 2;
		return padLeft + (idx / (points.length - 1)) * plotW;
	}

	function yPos(val: number): number {
		return padTop + plotH - ((val - yMin) / yRange) * plotH;
	}

	const linePath = $derived(
		points.map((p, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(p.value).toFixed(1)}`).join(' ')
	);

	const areaPath = $derived(
		points.length
			? `${linePath} L${xPos(points.length - 1).toFixed(1)},${(padTop + plotH).toFixed(1)} L${xPos(0).toFixed(1)},${(padTop + plotH).toFixed(1)} Z`
			: ''
	);

	const yTicks = $derived([0, 0.5, 1].map((t) => ({ val: yMin + yRange * t, y: padTop + plotH * (1 - t) })));

	let hoverIdx = $state<number | null>(null);
	const hovered = $derived(hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null);

	function onMove(e: MouseEvent) {
		if (points.length === 0) return;
		const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
		const relX = ((e.clientX - rect.left) / rect.width) * width - padLeft;
		const ratio = Math.max(0, Math.min(1, relX / plotW));
		hoverIdx = Math.round(ratio * (points.length - 1));
	}
</script>

{#if points.length < 2}
	<p class="text-sm text-text-muted py-10 text-center">Not enough data points to plot trend.</p>
{:else}
	<div class="relative">
		{#if hovered}
			<div class="pointer-events-none absolute right-2 top-0 rounded-md border border-border-strong bg-bg-elevated/95 px-2.5 py-1 text-xs shadow-lg">
				<span class="text-text-muted">{hovered.label}:</span>
				<strong class="ml-1 font-mono tabular-nums text-text-primary">{formatNumber(hovered.value)}{unit}</strong>
			</div>
		{/if}
		<svg
			viewBox="0 0 {width} {height}"
			class="w-full h-auto overflow-visible"
			role="img"
			onmousemove={onMove}
			onmouseleave={() => (hoverIdx = null)}
		>
			<defs>
				<linearGradient id="grad-{color.replace('#', '')}" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0%" stop-color={color} stop-opacity="0.28" />
					<stop offset="100%" stop-color={color} stop-opacity="0.0" />
				</linearGradient>
			</defs>

			{#each yTicks as tick}
				<line x1={padLeft} x2={width - padRight} y1={tick.y} y2={tick.y} stroke="#2c332e" stroke-dasharray="3 3" />
				<text x={padLeft - 8} y={tick.y + 4} text-anchor="end" class="fill-text-muted text-[11px] font-mono">
					{formatCompact(tick.val)}
				</text>
			{/each}

			<path d={areaPath} fill="url(#grad-{color.replace('#', '')})" />
			<path d={linePath} fill="none" stroke={color} stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />

			{#if hoverIdx !== null && hovered}
				<line
					x1={xPos(hoverIdx)}
					x2={xPos(hoverIdx)}
					y1={padTop}
					y2={padTop + plotH}
					stroke={color}
					stroke-opacity="0.45"
					stroke-dasharray="3 3"
				/>
				<circle cx={xPos(hoverIdx)} cy={yPos(hovered.value)} r="4" fill={color} stroke="#111312" stroke-width="2" />
			{/if}

			<text x={padLeft} y={height - 6} text-anchor="start" class="fill-text-muted text-[11px] font-mono">
				{points[0].label}
			</text>
			<text x={padLeft + plotW / 2} y={height - 6} text-anchor="middle" class="fill-text-muted text-[11px] font-mono">
				{points[Math.floor(points.length / 2)].label}
			</text>
			<text x={width - padRight} y={height - 6} text-anchor="end" class="fill-text-muted text-[11px] font-mono">
				{points[points.length - 1].label}
			</text>
		</svg>
	</div>
{/if}
