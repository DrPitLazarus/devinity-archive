import { f as attr, g as escape_html, i as derived, o as ensure_array_like, p as clsx, s as head, t as attr_class } from "../../../chunks/server2.js";
import { t as Crosshair } from "../../../chunks/crosshair.js";
import { t as RankBadge } from "../../../chunks/RankBadge.js";
import { a as formatCurrency, l as formatNumber } from "../../../chunks/format.js";
// src/routes/weapons/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let search = "";
		let showRemoved = true;
		const floodFiltered = derived(() => data.floodWeapons.filter((w) => {
			const q = search.trim().toLowerCase();
			if (q && !w.name.toLowerCase().includes(q) && !w.cat.toLowerCase().includes(q) && !w.class.toLowerCase().includes(q)) return false;
			return true;
		}));
		head("1b4s81q", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Weapons — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Crosshair($$renderer, { class: "h-6 w-6 text-br" });
		$$renderer.push(`<!----> Weapon Catalog &amp; Stats</h1> <p class="text-sm text-text-secondary mt-1">All 75 Flood weapons with aggregate accuracy from 2M round logs, plus Battle Royale kill totals.</p></div> <div class="flex flex-wrap items-center justify-between gap-3"><div class="flex gap-1.5"><button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-primary`)}>Flood (${escape_html(data.floodWeapons.length)})</button> <button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-secondary`)}>Battle Royale (${escape_html(data.brWeapons.length)})</button></div> `);
		$$renderer.push(`<!--[0--><div class="flex items-center gap-3"><input type="search"${attr("value", search)} placeholder="Search weapon or category..." class="input-field w-56 text-xs"/> <label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer"><input type="checkbox"${attr("checked", showRemoved, true)} class="accent-brand"/> Show Removed</label></div>`);
		$$renderer.push(`<!--]--></div> `);
		{
			$$renderer.push(`<!--[0--><div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Weapon</th><th>Category</th><th class="text-right">Price</th><th class="text-right">DMG / PvP</th><th class="text-right">RPM</th><th class="text-right">Uses</th><th class="text-right">Shots</th><th class="text-right">Accuracy</th></tr></thead><tbody><!--[-->`);
			const each_array = ensure_array_like(floodFiltered());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let w = each_array[$$index];
				$$renderer.push(`<tr${attr_class(clsx(w.removed ? "opacity-55" : ""))}><td><div class="flex items-center gap-2"><span class="font-medium">${escape_html(w.name)}</span> `);
				if (w.viprank) {
					$$renderer.push("<!--[0-->");
					RankBadge($$renderer, {
						rank: w.viprank,
						short: true
					});
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> `);
				if (w.removed) $$renderer.push(`<!--[0--><span class="badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <div class="font-mono text-[10px] text-text-muted">${escape_html(w.class)}</div></td><td class="text-xs text-text-muted whitespace-nowrap">${escape_html(w.cat)}</td><td class="text-right font-mono text-xs tabular-nums">${escape_html(w.price === -1 ? "Unlisted" : w.price === 0 ? "Free" : formatCurrency(w.price))}</td><td class="text-right font-mono text-xs tabular-nums">${escape_html(w.damage ?? "—")} / ${escape_html(w.pvpdamage ?? "—")}</td><td class="text-right font-mono text-xs tabular-nums text-text-secondary">${escape_html(w.rpm ?? "—")}</td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(w.total_uses))}</td><td class="text-right font-mono tabular-nums text-text-secondary">${escape_html(formatNumber(w.total_shots))}</td><td class="text-right font-mono tabular-nums text-brand">${escape_html(w.accuracy)}%</td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></div>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map