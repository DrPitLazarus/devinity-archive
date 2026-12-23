import { f as attr, g as escape_html, i as derived, o as ensure_array_like, u as stringify } from "../../../../chunks/server2.js";
import { a as formatCurrency, l as formatNumber, s as formatDateTime, u as formatPlaytime } from "../../../../chunks/format.js";
// src/routes/players/[steamId64]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const floodRows = derived(() => [
			["Last Played", formatDateTime(data.player.lastplayed)],
			["Level", formatNumber(data.player.plvl)],
			["Experience", formatNumber(data.player.exp)],
			["Playtime", formatPlaytime(data.player.playtime)],
			["Cash", formatCurrency(data.player.cash)],
			["Cash Earned", formatCurrency(data.player.cashearned)],
			["Weapon Value", formatCurrency(data.player.wepvalue)],
			["Rounds Won", formatNumber(data.player.roundswon)],
			["Rounds Played", formatNumber(data.player.rounds)],
			["Damage Dealt", formatNumber(data.player.damage)],
			["Props Destroyed", formatNumber(data.player.destroyed)],
			["Achievements", `${data.player.achcount} / 73`]
		]);
		const brRows = derived(() => data.br ? [
			["Last Played", formatDateTime(data.br.lastplayed)],
			["Level", formatNumber(data.br.plvl)],
			["Experience", formatNumber(data.br.exp)],
			["Playtime", formatPlaytime(data.br.playtime)],
			["Coins", formatNumber(data.br.coins)],
			["Rounds Won", formatNumber(data.br.roundswon)],
			["Rounds Played", formatNumber(data.br.rounds)],
			["Kills", formatNumber(data.br.kills)],
			["Deaths", formatNumber(data.br.deaths)],
			["K/D Ratio", Number(data.br.kd ?? 0).toFixed(2)],
			["Achievements", `${data.br.achcount} / 30`]
		] : []);
		$$renderer.push(`<div class="grid grid-cols-1 lg:grid-cols-2 gap-5"><section class="panel p-5 space-y-3"><div class="flex items-center justify-between"><h2 class="text-lg font-semibold text-brand">Flood</h2> <a${attr("href", `/players/${stringify(data.player.steamid64)}/flood`)} class="text-xs text-text-secondary hover:text-brand">View details →</a></div> `);
		if (!data.player.lastplayed) $$renderer.push(`<!--[0--><p class="text-sm text-text-muted py-6">This player has not played Flood.</p>`);
		else {
			$$renderer.push(`<!--[-1--><table class="data-table"><tbody><!--[-->`);
			const each_array = ensure_array_like(floodRows());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let [k, v] = each_array[$$index];
				$$renderer.push(`<tr><th class="text-left text-text-muted font-medium text-xs py-2">${escape_html(k)}</th><td class="text-right font-mono tabular-nums py-2">${escape_html(v)}</td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table>`);
		}
		$$renderer.push(`<!--]--></section> <section class="panel p-5 space-y-3"><div class="flex items-center justify-between"><h2 class="text-lg font-semibold text-br">Battle Royale</h2> `);
		if (data.br) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(data.player.steamid64)}/battle-royale`)} class="text-xs text-text-secondary hover:text-br">View details →</a>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (!data.br) $$renderer.push(`<!--[0--><p class="text-sm text-text-muted py-6">This player has not played Battle Royale.</p>`);
		else {
			$$renderer.push(`<!--[-1--><table class="data-table"><tbody><!--[-->`);
			const each_array_1 = ensure_array_like(brRows());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let [k, v] = each_array_1[$$index_1];
				$$renderer.push(`<tr><th class="text-left text-text-muted font-medium text-xs py-2">${escape_html(k)}</th><td class="text-right font-mono tabular-nums py-2">${escape_html(v)}</td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table>`);
		}
		$$renderer.push(`<!--]--></section></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map