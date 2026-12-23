<script lang="ts">
	import { getVipRank } from '#lib/data/vipRanks.ts';

	interface Props {
		rank: number | null | undefined;
		short?: boolean;
	}
	let { rank, short = false }: Props = $props();
	const info = $derived(getVipRank(rank));
</script>

<span class="badge {info.badgeClass}">
	{short ? info.shortName : info.name}
</span>
