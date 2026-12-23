<script lang="ts">
	import { formatCurrency, formatDateTime, formatNumber, formatPlaytime } from '#lib/utils/format.ts';

	let { data } = $props();

	const floodRows = $derived([
		['Last Played', formatDateTime(data.player.lastplayed)],
		['Level', formatNumber(data.player.plvl)],
		['Experience', formatNumber(data.player.exp)],
		['Playtime', formatPlaytime(data.player.playtime)],
		['Cash', formatCurrency(data.player.cash)],
		['Cash Earned', formatCurrency(data.player.cashearned)],
		['Weapon Value', formatCurrency(data.player.wepvalue)],
		['Rounds Won', formatNumber(data.player.roundswon)],
		['Rounds Played', formatNumber(data.player.rounds)],
		['Damage Dealt', formatNumber(data.player.damage)],
		['Props Destroyed', formatNumber(data.player.destroyed)],
		['Achievements', `${data.player.achcount} / 73`]
	]);

	const brRows = $derived(
		data.br
			? [
					['Last Played', formatDateTime(data.br.lastplayed)],
					['Level', formatNumber(data.br.plvl)],
					['Experience', formatNumber(data.br.exp)],
					['Playtime', formatPlaytime(data.br.playtime)],
					['Coins', formatNumber(data.br.coins)],
					['Rounds Won', formatNumber(data.br.roundswon)],
					['Rounds Played', formatNumber(data.br.rounds)],
					['Kills', formatNumber(data.br.kills)],
					['Deaths', formatNumber(data.br.deaths)],
					['K/D Ratio', Number(data.br.kd ?? 0).toFixed(2)],
					['Achievements', `${data.br.achcount} / 30`]
				]
			: []
	);
</script>

<div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
	<section class="panel p-5 space-y-3">
		<div class="flex items-center justify-between">
			<h2 class="text-lg font-semibold text-brand">Flood</h2>
			<a href="/players/{data.player.steamid64}/flood" class="text-xs text-text-secondary hover:text-brand">View details →</a>
		</div>
		{#if !data.player.lastplayed}
			<p class="text-sm text-text-muted py-6">This player has not played Flood.</p>
		{:else}
			<table class="data-table">
				<tbody>
					{#each floodRows as [k, v]}
						<tr>
							<th class="text-left text-text-muted font-medium text-xs py-2">{k}</th>
							<td class="text-right font-mono tabular-nums py-2">{v}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</section>

	<section class="panel p-5 space-y-3">
		<div class="flex items-center justify-between">
			<h2 class="text-lg font-semibold text-br">Battle Royale</h2>
			{#if data.br}
				<a href="/players/{data.player.steamid64}/battle-royale" class="text-xs text-text-secondary hover:text-br">View details →</a>
			{/if}
		</div>
		{#if !data.br}
			<p class="text-sm text-text-muted py-6">This player has not played Battle Royale.</p>
		{:else}
			<table class="data-table">
				<tbody>
					{#each brRows as [k, v]}
						<tr>
							<th class="text-left text-text-muted font-medium text-xs py-2">{k}</th>
							<td class="text-right font-mono tabular-nums py-2">{v}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</section>
</div>
