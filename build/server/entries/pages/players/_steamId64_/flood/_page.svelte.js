import { f as attr, g as escape_html, i as derived, n as attr_style, o as ensure_array_like, t as attr_class, u as stringify } from "../../../../../chunks/server2.js";
import { n as Check, t as Eye } from "../../../../../chunks/eye.js";
import { o as formatEventName } from "../../../../../chunks/constants.js";
import { a as formatCurrency, c as formatDuration, l as formatNumber, s as formatDateTime } from "../../../../../chunks/format.js";
// src/routes/players/[steamId64]/flood/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const base = derived(() => `/players/${data.player.steamid64}/flood`);
		const subTabs = [
			{
				id: "achievements",
				label: "Achievements"
			},
			{
				id: "props",
				label: "Fav. Props"
			},
			{
				id: "weapons",
				label: "Fav. Weapons"
			},
			{
				id: "owned",
				label: "Owned Weapons"
			},
			{
				id: "rounds",
				label: "Recent Rounds"
			},
			{
				id: "tokens",
				label: "Token Log"
			}
		];
		const unlockedCount = derived(() => data.achievements?.filter((a) => a.unlocked).length ?? 0);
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
		} else if (data.tab === "props" || data.tab === "weapons") $$renderer.push(`<!--[1--><div class="flex gap-1"><a${attr("href", `${base()}?tab=${stringify(data.tab)}&scope=recent`)}${attr_class(`btn text-xs py-1 px-2.5 ${data.scope === "recent" ? "btn-primary" : "btn-secondary"}`)}>Last 100 Rounds</a> <a${attr("href", `${base()}?tab=${stringify(data.tab)}&scope=lifetime`)}${attr_class(`btn text-xs py-1 px-2.5 ${data.scope === "lifetime" ? "btn-primary" : "btn-secondary"}`)}>Lifetime</a></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (data.tab === "achievements" && data.achievements) {
			$$renderer.push(`<!--[0--><p class="text-xs text-text-secondary">Unlocked <strong class="text-brand">${escape_html(unlockedCount())}</strong> of ${escape_html(data.achievements.length)} Flood achievements.</p> <div class="grid grid-cols-1 md:grid-cols-2 gap-3"><!--[-->`);
			const each_array_1 = ensure_array_like(data.achievements);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let ach = each_array_1[$$index_1];
				$$renderer.push(`<div${attr_class(`panel p-3.5 flex items-center gap-3.5 ${ach.unlocked ? "border-brand/35 bg-brand/[0.04]" : "opacity-85"}`)}><div class="relative h-11 w-11 shrink-0 flex items-center justify-center rounded-lg bg-bg-base border border-border-subtle"><img${attr("src", `/archive/fmachievements/${stringify(ach.icon)}.png`)} alt="" class="h-8 w-8 object-contain" loading="lazy"/> `);
				if (ach.pin) $$renderer.push(`<!--[0--><img${attr("src", `/archive/fmachievements/${stringify(ach.pin)}.png`)} alt="" class="absolute -bottom-1 -right-1 h-4 w-4" loading="lazy"/>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <div class="flex-1 min-w-0 space-y-1"><div class="flex items-center justify-between gap-2"><span class="font-medium text-sm truncate">${escape_html(ach.name)}</span> `);
				if (ach.unlocked) {
					$$renderer.push(`<!--[0--><span class="badge bg-brand/15 text-brand border-brand/30 text-[10px]">`);
					Check($$renderer, { class: "h-3 w-3" });
					$$renderer.push(`<!----> Unlocked</span>`);
				} else $$renderer.push(`<!--[-1--><span class="text-[11px] font-mono tabular-nums text-text-muted">${escape_html(formatNumber(ach.value))} / ${escape_html(formatNumber(ach.goal))}</span>`);
				$$renderer.push(`<!--]--></div> <p class="text-xs text-text-muted truncate">${escape_html(ach.hidden && !ach.unlocked && true ? "Hidden achievement" : ach.desc)}</p> `);
				if (!ach.unlocked) $$renderer.push(`<!--[0--><div class="h-1.5 w-full rounded-full bg-bg-base overflow-hidden"><div class="h-full bg-brand/80 rounded-full"${attr_style(`width: ${stringify(ach.progress)}%`)}></div></div>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else if (data.tab === "props" && data.props) {
			$$renderer.push(`<!--[1--><div class="panel overflow-hidden"><table class="data-table"><thead><tr><th>Prop</th><th>Category</th><th class="text-right">Rounds Used</th><th class="text-right">Total Spawned</th></tr></thead><tbody>`);
			if (data.props.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="4" class="py-10 text-center text-text-muted">No prop records found.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_2 = ensure_array_like(data.props);
				for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
					let row = each_array_2[$$index_2];
					$$renderer.push(`<tr><td class="font-medium"><a${attr("href", `/props?highlight=${stringify(row.prop)}`)} class="hover:text-brand">${escape_html(row.name)}</a></td><td class="text-xs text-text-muted">${escape_html(row.cat || "—")}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(row.usecount))}</td><td class="text-right font-mono tabular-nums text-brand">${escape_html(formatNumber(row.spawned))}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div>`);
		} else if (data.tab === "weapons" && data.favWeapons) {
			$$renderer.push(`<!--[2--><div class="panel overflow-hidden"><table class="data-table"><thead><tr><th>Weapon</th><th class="text-right">Rounds Used</th><th class="text-right">Accuracy</th><th class="text-right">Hits</th><th class="text-right">Shots</th></tr></thead><tbody>`);
			if (data.favWeapons.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="5" class="py-10 text-center text-text-muted">No weapon records found.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_3 = ensure_array_like(data.favWeapons);
				for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
					let row = each_array_3[$$index_3];
					$$renderer.push(`<tr><td class="font-medium">${escape_html(row.name)}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(row.usecount))}</td><td class="text-right font-mono tabular-nums text-brand">${escape_html(row.accuracy)}%</td><td class="text-right font-mono tabular-nums text-text-secondary">${escape_html(formatNumber(row.hits))}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(row.shots))}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div>`);
		} else if (data.tab === "owned" && data.ownedWeapons) {
			$$renderer.push(`<!--[3--><div class="panel overflow-hidden"><table class="data-table"><thead><tr><th>Weapon</th><th>Category</th><th class="text-right">Price</th><th class="text-right">Holstered</th></tr></thead><tbody>`);
			if (data.ownedWeapons.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="4" class="py-10 text-center text-text-muted">No owned weapons recorded.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_4 = ensure_array_like(data.ownedWeapons);
				for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
					let w = each_array_4[$$index_4];
					$$renderer.push(`<tr><td class="font-medium">${escape_html(w.name)} `);
					if (w.removed) $$renderer.push(`<!--[0--><span class="ml-1 badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></td><td class="text-xs text-text-muted">${escape_html(w.cat)}</td><td class="text-right font-mono tabular-nums">${escape_html(formatCurrency(Math.max(0, w.price)))}</td><td class="text-right">`);
					if (w.holstered) {
						$$renderer.push("<!--[0-->");
						Check($$renderer, { class: "h-4 w-4 text-brand inline" });
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div>`);
		} else if (data.tab === "rounds" && data.recentRounds) {
			$$renderer.push(`<!--[4--><div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Round</th><th>Date</th><th>Server</th><th>Event</th><th class="text-right">Damage</th><th class="text-right">Destroyed</th><th class="text-right">HP</th><th class="text-right">Net Cash</th><th class="text-right">Alive</th></tr></thead><tbody>`);
			if (data.recentRounds.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="9" class="py-10 text-center text-text-muted">No recent round records.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_5 = ensure_array_like(data.recentRounds);
				for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
					let r = each_array_5[$$index_5];
					const profit = derived(() => Number(r.moneyearned) - Number(r.moneyspent));
					$$renderer.push(`<tr><td class="font-mono"><a${attr("href", `/rounds/${stringify(r.round)}`)} class="text-brand hover:underline">#${escape_html(r.round)}</a></td><td class="font-mono text-xs text-text-muted">${escape_html(formatDateTime(r.date))}</td><td><span class="badge bg-bg-elevated border-border-subtle">${escape_html(r.server)}</span></td><td class="text-xs">${escape_html(formatEventName(r.event))}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(r.damage))}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(r.destroyed))}</td><td${attr_class(`text-right font-mono tabular-nums ${r.health > 0 ? "text-brand" : "text-danger"}`)}>${escape_html(r.health)}</td><td${attr_class(`text-right font-mono tabular-nums ${profit() >= 0 ? "text-brand" : "text-danger"}`)}>${escape_html(profit() >= 0 ? "+" : "")}${escape_html(formatNumber(profit()))}</td><td class="text-right font-mono tabular-nums text-text-muted">${escape_html(formatDuration(r.alivetime))}</td></tr>`);
				}
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></div>`);
		} else if (data.tab === "tokens" && data.tokenTx) {
			$$renderer.push(`<!--[5--><div class="panel overflow-hidden"><table class="data-table"><thead><tr><th>Date</th><th class="text-right">Change</th><th class="text-right">Balance After</th><th>Comment</th></tr></thead><tbody>`);
			if (data.tokenTx.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="4" class="py-10 text-center text-text-muted">No token transactions found.</td></tr>`);
			else {
				$$renderer.push(`<!--[-1--><!--[-->`);
				const each_array_6 = ensure_array_like(data.tokenTx);
				for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
					let tx = each_array_6[$$index_6];
					$$renderer.push(`<tr><td class="font-mono text-xs text-text-muted">${escape_html(formatDateTime(tx.time))}</td><td${attr_class(`text-right font-mono tabular-nums ${tx.amount >= 0 ? "text-brand" : "text-danger"}`)}>${escape_html(tx.amount >= 0 ? "+" : "")}${escape_html(formatNumber(tx.amount))}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(tx.sum))}</td><td class="text-xs text-text-secondary">${escape_html(tx.comment || "—")}</td></tr>`);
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