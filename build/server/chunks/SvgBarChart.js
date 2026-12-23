import { f as attr, g as escape_html, i as derived, n as attr_style, o as ensure_array_like, u as stringify } from "./server2.js";
import { i as formatCompact, l as formatNumber } from "./format.js";
// src/lib/components/SvgBarChart.svelte
function SvgBarChart($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { items, color = "#94cc4b", horizontal = true, compactValues = false } = $$props;
		const maxVal = derived(() => Math.max(1, ...items.map((i) => i.value)));
		if (items.length === 0) $$renderer.push(`<!--[0--><p class="text-sm text-text-muted py-6 text-center">No data available.</p>`);
		else if (horizontal) {
			$$renderer.push(`<!--[1--><div class="flex flex-col gap-2.5"><!--[-->`);
			const each_array = ensure_array_like(items);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let item = each_array[$$index];
				const pct = derived(() => Math.max(1.5, item.value / maxVal() * 100));
				$$renderer.push(`<div class="grid grid-cols-[minmax(90px,135px)_1fr_auto] items-center gap-3 text-xs"><span class="truncate text-text-secondary"${attr("title", item.label)}>${escape_html(item.label)}</span> <div class="h-3 rounded-full bg-bg-base overflow-hidden border border-border-subtle/50"><div class="h-full rounded-full transition-all duration-300"${attr_style(`width: ${stringify(pct())}%; background-color: ${stringify(color)};`)}></div></div> <span class="font-mono tabular-nums text-text-primary text-right min-w-[3.5rem]">${escape_html(compactValues ? formatCompact(item.value) : formatNumber(item.value))}</span></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push(`<!--[-1--><div class="flex items-end gap-2 h-44 pt-4"><!--[-->`);
			const each_array_1 = ensure_array_like(items);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let item = each_array_1[$$index_1];
				const pct = derived(() => Math.max(2, item.value / maxVal() * 100));
				$$renderer.push(`<div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end min-w-0"><span class="text-[11px] font-mono tabular-nums text-text-secondary">${escape_html(formatCompact(item.value))}</span> <div class="w-full max-w-12 rounded-t-md transition-all duration-300"${attr_style(`height: ${stringify(pct())}%; background-color: ${stringify(color)}; opacity: 0.9;`)}${attr("title", `${stringify(item.label)}: ${stringify(formatNumber(item.value))}`)}></div> <span class="text-[11px] text-text-muted truncate w-full text-center"${attr("title", item.label)}>${escape_html(item.label)}</span></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]-->`);
	});
}
export { SvgBarChart as t };

//# sourceMappingURL=SvgBarChart.js.map