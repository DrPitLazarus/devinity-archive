import { f as attr, g as escape_html, i as derived, n as attr_style, o as ensure_array_like, t as attr_class, u as stringify } from "../../../../../chunks/server2.js";
import { n as Check, t as Eye } from "../../../../../chunks/eye.js";
import { t as StatCard } from "../../../../../chunks/StatCard.js";
import { l as formatNumber, r as formatBrItemName, s as formatDateTime } from "../../../../../chunks/format.js";
// src/routes/players/[steamId64]/battle-royale/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const base = derived(() => `/players/${data.player.steamid64}/battle-royale`);
		const subTabs = [
			{
				id: "achievements",
				label: "Achievements"
			},
			{
				id: "kills",
				label: "Kills"
			},
			{
				id: "deaths",
				label: "Deaths"
			},
			{
				id: "items",
				label: "Items"
			},
			{
				id: "coins",
				label: "Coin Log"
			}
		];
		$$renderer.push(`<div class="space-y-4"><div class="flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap gap-1.5"><!--[-->`);
		const each_array = ensure_array_like(subTabs);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let st = each_array[$$index];
			$$renderer.push(`<a${attr("href", `${base()}?tab=${stringify(st.id)}`)}${attr_class(`btn text-xs py-1.5 px-3 ${data.tab === st.id ? "btn-primary" : "btn-secondary"}`)}>${escape_html(st.label)}</a>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (data.tab === "achievements") {
			$$renderer.push(`<!--[0--><button type="button" class="btn btn-secondary text-xs py-1.5 px-3">`);
			$$renderer.push("<!--[-1-->");
			Eye($$renderer, { class: "h-3.5 w-3.5" });
			$$renderer.push(`<!----> Show Hidden`);
			$$renderer.push(`<!--]--></button>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (data.tab === "achievements" && data.achievements) {
			$$renderer.push(`<!--[0--><p class="text-xs text-text-secondary">Unlocked <strong class="text-br">${escape_html(data.achievements.filter((a) => a.unlocked).length)}</strong> of ${escape_html(data.achievements.length)} Battle Royale achievements.</p> <div class="grid grid-cols-1 md:grid-cols-2 gap-3"><!--[-->`);
			const each_array_1 = ensure_array_like(data.achievements);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let ach = each_array_1[$$index_1];
				$$renderer.push(`<div${attr_class(`panel p-3.5 space-y-1.5 ${ach.unlocked ? "border-br/35 bg-br/[0.04]" : "opacity-85"}`)}><div class="flex items-center justify-between gap-2"><span class="font-medium text-sm">${escape_html(ach.name)}</span> `);
				if (ach.unlocked) {
					$$renderer.push(`<!--[0--><span class="badge bg-br/15 text-br border-br/30 text-[10px]">`);
					Check($$renderer, { class: "h-3 w-3" });
					$$renderer.push(`<!----> +${escape_html(ach.exp)} XP</span>`);
				} else $$renderer.push(`<!--[-1--><span class="text-[11px] font-mono tabular-nums text-text-muted">${escape_html(ach.value)} / ${escape_html(ach.goal)}</span>`);
				$$renderer.push(`<!--]--></div> <p class="text-xs text-text-muted">${escape_html(ach.hidden && !ach.unlocked && true ? "Hidden achievement" : ach.desc)}</p> `);
				if (!ach.unlocked) $$renderer.push(`<!--[0--><div class="h-1.5 w-full rounded-full bg-bg-base overflow-hidden"><div class="h-full bg-br/80 rounded-full"${attr_style(`width: ${stringify(ach.progress)}%`)}></div></div>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else if (data.tab === "kills" && data.combat) {
			$$renderer.push(`<!--[1--><div class="grid grid-cols-2 gap-3 max-w-md">`);
			StatCard($$renderer, {
				label: "Total Kills",
				value: formatNumber(data.combat.killSummary.kills),
				accent: "br"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Headshots",
				value: formatNumber(data.combat.killSummary.headshots)
			});
			$$renderer.push(`<!----></div> <div class="grid grid-cols-1 lg:grid-cols-2 gap-4"><div class="panel overflow-hidden"><div class="px-4 py-3 border-b border-border-subtle font-semibold text-sm">Top Victims</div> <table class="data-table"><thead><tr><th>Player</th><th class="text-right">HS</th><th class="text-right">Kills</th></tr></thead><tbody>`);
			if (data.combat.playersKilled.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="3" class="py-8 text-center text-text-muted">No kills recorded.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_2 = ensure_array_like(data.combat.playersKilled);
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let r = each_array_2[$$index_2];
					$$renderer.push(`<tr><td>`);
					if (r.steamid64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(r.steamid64)}`)} class="hover:text-brand">${escape_html(r.nick)}</a>`);
					else $$renderer.push(`<!--[-1-->${escape_html(r.nick)}`);
					$$renderer.push(`<!--]--></td><td class="text-right font-mono tabular-nums text-text-muted">${escape_html(formatNumber(r.headshots))}</td><td class="text-right font-mono tabular-nums text-br">${escape_html(formatNumber(r.count))}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> <div class="panel overflow-hidden"><div class="px-4 py-3 border-b border-border-subtle flex items-center justify-between"><span class="font-semibold text-sm">Kills by Weapon</span> <span class="text-[11px] text-text-muted">IDs (config missing)</span></div> <table class="data-table"><thead><tr><th>Weapon</th><th class="text-right">HS</th><th class="text-right">Kills</th></tr></thead><tbody>`);
			if (data.combat.weaponsKills.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="3" class="py-8 text-center text-text-muted">No weapon kills recorded.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_3 = ensure_array_like(data.combat.weaponsKills);
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let w = each_array_3[$$index_3];
					$$renderer.push(`<tr><td class="font-mono text-xs">${escape_html(w.name)}</td><td class="text-right font-mono tabular-nums text-text-muted">${escape_html(formatNumber(w.headshots))}</td><td class="text-right font-mono tabular-nums text-br">${escape_html(formatNumber(w.count))}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></div>`);
		} else if (data.tab === "deaths" && data.combat) {
			$$renderer.push(`<!--[2--><div class="grid grid-cols-2 sm:grid-cols-5 gap-3">`);
			StatCard($$renderer, {
				label: "Total Deaths",
				value: formatNumber(data.combat.deathSummary.deaths),
				accent: "danger"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Headshot",
				value: formatNumber(data.combat.deathSummary.headshot)
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Teamkill",
				value: formatNumber(data.combat.deathSummary.teamkill)
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Sphere",
				value: formatNumber(data.combat.deathSummary.spherekill)
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "World",
				value: formatNumber(data.combat.deathSummary.worldkill)
			});
			$$renderer.push(`<!----></div> <div class="grid grid-cols-1 lg:grid-cols-2 gap-4"><div class="panel overflow-hidden"><div class="px-4 py-3 border-b border-border-subtle font-semibold text-sm">Killed Most By</div> <table class="data-table"><thead><tr><th>Player</th><th class="text-right">HS</th><th class="text-right">Deaths</th></tr></thead><tbody>`);
			if (data.combat.playersKilledBy.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="3" class="py-8 text-center text-text-muted">No deaths recorded.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_4 = ensure_array_like(data.combat.playersKilledBy);
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let r = each_array_4[$$index_4];
					$$renderer.push(`<tr><td>`);
					if (r.steamid64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(r.steamid64)}`)} class="hover:text-brand">${escape_html(r.nick)}</a>`);
					else $$renderer.push(`<!--[-1-->${escape_html(r.nick)}`);
					$$renderer.push(`<!--]--></td><td class="text-right font-mono tabular-nums text-text-muted">${escape_html(formatNumber(r.headshots))}</td><td class="text-right font-mono tabular-nums text-danger">${escape_html(formatNumber(r.count))}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div> <div class="panel overflow-hidden"><div class="px-4 py-3 border-b border-border-subtle flex items-center justify-between"><span class="font-semibold text-sm">Deaths by Weapon</span> <span class="text-[11px] text-text-muted">IDs (config missing)</span></div> <table class="data-table"><thead><tr><th>Weapon</th><th class="text-right">HS</th><th class="text-right">Deaths</th></tr></thead><tbody>`);
			if (data.combat.weaponsKilledBy.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="3" class="py-8 text-center text-text-muted">No weapon deaths recorded.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_5 = ensure_array_like(data.combat.weaponsKilledBy);
				for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
					let w = each_array_5[$$index_5];
					$$renderer.push(`<tr><td class="font-mono text-xs">${escape_html(w.name)}</td><td class="text-right font-mono tabular-nums text-text-muted">${escape_html(formatNumber(w.headshots))}</td><td class="text-right font-mono tabular-nums text-danger">${escape_html(formatNumber(w.count))}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></div>`);
		} else if (data.tab === "items" && data.items) {
			$$renderer.push(`<!--[3--><div class="panel overflow-hidden"><table class="data-table"><thead><tr><th>Item</th><th>Raw Slug</th><th class="text-right">Equipped</th></tr></thead><tbody>`);
			if (data.items.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="3" class="py-10 text-center text-text-muted">No Battle Royale items owned.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_6 = ensure_array_like(data.items);
				for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
					let it = each_array_6[$$index_6];
					$$renderer.push(`<tr><td class="font-medium">${escape_html(formatBrItemName(it.item))}</td><td class="font-mono text-xs text-text-muted">${escape_html(it.item)}</td><td class="text-right">`);
					if (it.equipped) {
						$$renderer.push("<!--[0-->");
						Check($$renderer, { class: "h-4 w-4 text-br inline" });
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div>`);
		} else if (data.tab === "coins" && data.coinTx) {
			$$renderer.push(`<!--[4--><div class="panel overflow-hidden"><table class="data-table"><thead><tr><th>Date</th><th class="text-right">Amount</th><th class="text-right">Type</th><th>Comment</th></tr></thead><tbody>`);
			if (data.coinTx.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="4" class="py-10 text-center text-text-muted">No coin transactions found.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_7 = ensure_array_like(data.coinTx);
				for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
					let tx = each_array_7[$$index_7];
					$$renderer.push(`<tr><td class="font-mono text-xs text-text-muted">${escape_html(formatDateTime(tx.date))}</td><td${attr_class(`text-right font-mono tabular-nums ${tx.amount >= 0 ? "text-br" : "text-danger"}`)}>${escape_html(tx.amount >= 0 ? "+" : "")}${escape_html(formatNumber(tx.amount))}</td><td class="text-right font-mono text-xs text-text-muted">#${escape_html(tx.type)}</td><td class="text-xs text-text-secondary">${escape_html(tx.comment || "—")}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map