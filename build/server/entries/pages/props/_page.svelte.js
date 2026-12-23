import { f as attr, g as escape_html, i as derived, o as ensure_array_like, s as head, t as attr_class } from "../../../chunks/server2.js";
import { t as Box } from "../../../chunks/box.js";
import "../../../chunks/SvgLineChart.js";
import { a as formatCurrency, l as formatNumber } from "../../../chunks/format.js";
// src/routes/props/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let search = "";
		let sortBy = "total_spawned";
		let showRemoved = true;
		const filtered = derived(() => {
			const q = search.trim().toLowerCase();
			let list = data.props.filter((p) => {
				if (q && !p.name.toLowerCase().includes(q) && !p.cat.toLowerCase().includes(q) && !p.tags.toLowerCase().includes(q)) return false;
				return true;
			});
			list = [...list].sort((a, b) => {
				return (b[sortBy] ?? 0) - (a[sortBy] ?? 0);
			});
			return list;
		});
		head("167lofp", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Props — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Box($$renderer, { class: "h-6 w-6 text-purple" });
		$$renderer.push(`<!----> Prop Catalog &amp; Usage Trends</h1> <p class="text-sm text-text-secondary mt-1">203 Flood props compared with <code class="font-mono text-xs">config_props_old</code>. Click any prop to inspect 2017–2024 spawn trends.</p></div> <div class="panel p-4 flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap gap-1.5"><button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-primary`)}>All (${escape_html(data.props.length)})</button> <button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-secondary`)}>Unused Recently</button> <button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-secondary`)}>Changed vs Old</button></div> <div class="flex flex-wrap items-center gap-3"><input type="search"${attr("value", search)} placeholder="Search prop, category, tag..." class="input-field w-56 text-xs"/> `);
		$$renderer.select({
			value: sortBy,
			class: "input-field text-xs"
		}, ($$renderer) => {
			$$renderer.option({ value: "total_spawned" }, ($$renderer) => {
				$$renderer.push(`Sort: Lifetime Spawns`);
			});
			$$renderer.option({ value: "recent_spawned" }, ($$renderer) => {
				$$renderer.push(`Sort: Recent Spawns`);
			});
			$$renderer.option({ value: "price" }, ($$renderer) => {
				$$renderer.push(`Sort: Price`);
			});
			$$renderer.option({ value: "health" }, ($$renderer) => {
				$$renderer.push(`Sort: Health`);
			});
			$$renderer.option({ value: "name" }, ($$renderer) => {
				$$renderer.push(`Sort: Name`);
			});
		});
		$$renderer.push(` <label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer"><input type="checkbox"${attr("checked", showRemoved, true)} class="accent-brand"/> Show Removed</label></div></div> <div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Prop</th><th>Category</th><th class="text-right">Price</th><th class="text-right">HP</th><th class="text-right">Float</th><th class="text-right">Lifetime</th><th class="text-right">Last 25k Rounds</th></tr></thead><tbody><!--[-->`);
		const each_array = ensure_array_like(filtered());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let p = each_array[$$index];
			$$renderer.push(`<tr${attr_class(`cursor-pointer ${p.removed ? "opacity-55" : ""}`)}><td><div class="font-medium flex items-center gap-2"><span>${escape_html(p.name)}</span> `);
			if (p.removed) $$renderer.push(`<!--[0--><span class="badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			if (p.description) $$renderer.push(`<!--[0--><div class="text-[11px] text-text-muted max-w-md truncate">${escape_html(p.description)}</div>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></td><td class="text-xs text-text-muted whitespace-nowrap">${escape_html(p.cat)}</td><td class="text-right font-mono tabular-nums">${escape_html(formatCurrency(p.price))} `);
			if (p.old_price !== null && p.old_price !== p.price) $$renderer.push(`<!--[0--><span class="block text-[10px] text-text-muted line-through">${escape_html(formatCurrency(p.old_price))}</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(p.health))} `);
			if (p.old_health !== null && p.old_health !== p.health) $$renderer.push(`<!--[0--><span class="block text-[10px] text-text-muted line-through">${escape_html(formatNumber(p.old_health))}</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></td><td class="text-right font-mono text-xs text-text-muted">${escape_html(p.floatability)}</td><td class="text-right font-mono tabular-nums text-brand">${escape_html(formatNumber(p.total_spawned))}</td><td class="text-right font-mono tabular-nums text-text-secondary">${escape_html(formatNumber(p.recent_spawned))}</td></tr>`);
		}
		$$renderer.push(`<!--]--></tbody></table></div></div></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map