import { f as attr, g as escape_html, i as derived, l as spread_props, o as ensure_array_like, s as head, t as attr_class, u as stringify } from "../../../../chunks/server2.js";
import { t as Icon } from "../../../../chunks/Icon.js";
import { t as Trophy } from "../../../../chunks/trophy.js";
import { t as SteamAvatar } from "../../../../chunks/SteamAvatar.js";
import { t as RankBadge } from "../../../../chunks/RankBadge.js";
import { o as formatEventName } from "../../../../chunks/constants.js";
import { c as formatDuration, l as formatNumber, s as formatDateTime, t as countryCodeToFlag } from "../../../../chunks/format.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/arrow-left.svelte
var __iconData = {
	"name": "arrow-left",
	"size": 24,
	"node": [["path", { "d": "m12 19-7-7 7-7" }], ["path", { "d": "M19 12H5" }]]
};
__iconData.node;
function Arrow_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/rounds/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let selectedPly = null;
		const totalProps = derived(() => data.props.reduce((acc, p) => acc + p.amount, 0));
		const survivors = derived(() => data.players.filter((p) => p.health > 0));
		const topDamage = derived(() => [...data.players].sort((a, b) => b.damage - a.damage)[0] ?? null);
		const topDestroyed = derived(() => [...data.players].sort((a, b) => b.destroyed - a.destroyed)[0] ?? null);
		const topProfit = derived(() => [...data.players].sort((a, b) => Number(b.moneyearned) - Number(b.moneyspent) - (Number(a.moneyearned) - Number(a.moneyspent)))[0] ?? null);
		function propsFor(ply) {
			return data.props.filter((p) => p.ply === ply);
		}
		function weaponsFor(ply) {
			return data.weapons.filter((w) => w.ply === ply);
		}
		head("1jf17x6", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Round #${escape_html(formatNumber(data.round.id))} — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><div class="space-y-3"><a href="/rounds" class="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-brand">`);
		Arrow_left($$renderer, { class: "h-3.5 w-3.5" });
		$$renderer.push(`<!----> Back to Round Browser</a> <div class="flex flex-wrap items-center gap-3"><h1 class="text-2xl sm:text-3xl font-bold font-mono">Round #${escape_html(formatNumber(data.round.id))}</h1> <span class="badge bg-info/15 text-info border-info/30">${escape_html(data.round.server)}</span> <span class="badge bg-brand/15 text-brand border-brand/30">${escape_html(formatEventName(data.round.event))}</span> `);
		if (data.round.endtype) $$renderer.push(`<!--[0--><span class="badge bg-bg-elevated border-border-subtle capitalize">${escape_html(data.round.endtype)}</span>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary font-mono"><span>${escape_html(formatDateTime(data.round.date))}</span> <span>•</span> <span>${escape_html(data.players.length)} players</span> <span>•</span> <span>${escape_html(formatNumber(totalProps()))} props</span> <span>•</span> <span>${escape_html(formatDuration(data.round.duration))} fight</span></div></div> <div class="grid grid-cols-1 md:grid-cols-4 gap-3"><div class="panel p-4 md:col-span-1 space-y-1.5"><span class="text-xs uppercase tracking-wider text-brand font-medium flex items-center gap-1.5">`);
		Trophy($$renderer, { class: "h-3.5 w-3.5" });
		$$renderer.push(`<!----> ${escape_html(data.round.endtype === "winner" ? "Winner(s)" : "Survivor(s)")}</span> `);
		if (survivors().length === 0) $$renderer.push(`<!--[0--><span class="text-xs text-text-muted">None</span>`);
		else {
			$$renderer.push(`<!--[-1--><div class="flex flex-wrap gap-1.5"><!--[-->`);
			const each_array = ensure_array_like(survivors());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let s = each_array[$$index];
				$$renderer.push(`<a${attr("href", s.steamid64 ? `/players/${s.steamid64}` : "#")} class="badge bg-brand/15 text-brand border-brand/30 hover:bg-brand/25">${escape_html(s.nick)}</a>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (topDamage() && topDamage().damage > 0) $$renderer.push(`<!--[0--><div class="panel p-4"><div class="text-xs uppercase tracking-wider text-text-muted">Most Damage</div> <div class="font-semibold mt-0.5 truncate">${escape_html(topDamage().nick)}</div> <div class="font-mono text-sm text-br">${escape_html(formatNumber(topDamage().damage))} dmg</div></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (topDestroyed() && topDestroyed().destroyed > 0) $$renderer.push(`<!--[0--><div class="panel p-4"><div class="text-xs uppercase tracking-wider text-text-muted">Most Destroyed</div> <div class="font-semibold mt-0.5 truncate">${escape_html(topDestroyed().nick)}</div> <div class="font-mono text-sm text-danger">${escape_html(formatNumber(topDestroyed().destroyed))} props</div></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (topProfit()) {
			$$renderer.push("<!--[0-->");
			const pval = derived(() => Number(topProfit().moneyearned) - Number(topProfit().moneyspent));
			if (pval() > 0) $$renderer.push(`<!--[0--><div class="panel p-4"><div class="text-xs uppercase tracking-wider text-text-muted">Most Profit</div> <div class="font-semibold mt-0.5 truncate">${escape_html(topProfit().nick)}</div> <div class="font-mono text-sm text-brand">+$${escape_html(formatNumber(pval()))}</div></div>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="panel overflow-hidden"><div class="px-4 py-3 border-b border-border-subtle flex items-center justify-between"><h2 class="font-semibold text-sm">Scoreboard</h2> <span class="text-xs text-text-muted">Click a row to expand props &amp; weapons</span></div> <div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Player</th><th>Rank (then)</th><th class="text-right">Damage</th><th class="text-right">Destroyed</th><th class="text-right">Alive</th><th class="text-right">Spent</th><th class="text-right">Earned</th><th class="text-right">HP</th><th>Team</th></tr></thead><tbody><!--[-->`);
		const each_array_1 = ensure_array_like(data.players);
		for (let $$index_3 = 0, $$length = each_array_1.length; $$index_3 < $$length; $$index_3++) {
			let p = each_array_1[$$index_3];
			const isOpen = derived(() => selectedPly === p.ply);
			$$renderer.push(`<tr${attr_class(`cursor-pointer ${p.health === 0 ? "opacity-75" : ""}`)}><td><div class="flex items-center gap-2.5">`);
			SteamAvatar($$renderer, {
				src: p.steamid64 ? data.avatars[p.steamid64] : null,
				alt: p.nick,
				size: "sm"
			});
			$$renderer.push(`<!----> <div class="flex items-center gap-1.5 min-w-0">`);
			if (p.nationality) $$renderer.push(`<!--[0--><span>${escape_html(countryCodeToFlag(p.nationality))}</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (p.steamid64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(p.steamid64)}`)} class="font-medium hover:text-brand truncate">${escape_html(p.nick)}</a>`);
			else $$renderer.push(`<!--[-1--><span class="truncate">${escape_html(p.nick)}</span>`);
			$$renderer.push(`<!--]--> <span class="text-[10px] font-mono text-text-muted shrink-0">Lv.${escape_html(p.curlvl)}</span></div></div></td><td>`);
			RankBadge($$renderer, {
				rank: p.curviprank,
				short: true
			});
			$$renderer.push(`<!----></td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(p.damage))}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(p.destroyed))}</td><td class="text-right font-mono tabular-nums text-text-muted">${escape_html(formatDuration(p.alivetime))}</td><td class="text-right font-mono tabular-nums text-text-muted">$${escape_html(formatNumber(p.moneyspent))}</td><td class="text-right font-mono tabular-nums text-brand">$${escape_html(formatNumber(p.moneyearned))}</td><td${attr_class(`text-right font-mono tabular-nums ${p.health > 0 ? "text-brand font-semibold" : "text-danger"}`)}>${escape_html(p.health)}</td><td class="text-xs text-text-muted">${escape_html(p.teamname ?? "—")}</td></tr> `);
			if (isOpen()) {
				$$renderer.push("<!--[0-->");
				const pProps = derived(() => propsFor(p.ply));
				const pWeps = derived(() => weaponsFor(p.ply));
				$$renderer.push(`<tr class="bg-bg-elevated/40"><td colspan="9" class="p-4"><div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs"><div class="space-y-2"><h3 class="font-semibold text-text-primary">Props Spawned (${escape_html(pProps().reduce((a, x) => a + x.amount, 0))})</h3> `);
				if (pProps().length === 0) $$renderer.push(`<!--[0--><p class="text-text-muted">No props recorded.</p>`);
				else {
					$$renderer.push(`<!--[-1--><div class="flex flex-wrap gap-1.5"><!--[-->`);
					const each_array_2 = ensure_array_like(pProps());
					for (let $$index_1 = 0, $$length = each_array_2.length; $$index_1 < $$length; $$index_1++) {
						let pr = each_array_2[$$index_1];
						$$renderer.push(`<span class="badge bg-bg-base border-border-subtle"><span class="font-mono text-brand">${escape_html(pr.amount)}×</span> ${escape_html(pr.name)}</span>`);
					}
					$$renderer.push(`<!--]--></div>`);
				}
				$$renderer.push(`<!--]--></div> <div class="space-y-2"><h3 class="font-semibold text-text-primary">Weapons Used (${escape_html(pWeps().length)})</h3> `);
				if (pWeps().length === 0) $$renderer.push(`<!--[0--><p class="text-text-muted">No weapon shots recorded.</p>`);
				else {
					$$renderer.push(`<!--[-1--><table class="data-table text-xs"><thead><tr><th>Weapon</th><th class="text-right">Hits</th><th class="text-right">Shots</th><th class="text-right">Acc</th></tr></thead><tbody><!--[-->`);
					const each_array_3 = ensure_array_like(pWeps());
					for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
						let w = each_array_3[$$index_2];
						$$renderer.push(`<tr><td>${escape_html(w.name)}</td><td class="text-right font-mono">${escape_html(w.hits)}</td><td class="text-right font-mono">${escape_html(w.shots)}</td><td class="text-right font-mono text-brand">${escape_html(w.shots > 0 ? Math.round(w.hits / w.shots * 100) : 0)}%</td></tr>`);
					}
					$$renderer.push(`<!--]--></tbody></table>`);
				}
				$$renderer.push(`<!--]--></div></div></td></tr>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></tbody></table></div></div></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map