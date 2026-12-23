import { f as attr, g as escape_html, l as spread_props } from "./server2.js";
import { n as page } from "./state.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/chevron-left.svelte
var __iconData$1 = {
	"name": "chevron-left",
	"size": 24,
	"node": [["path", { "d": "m15 18-6-6 6-6" }]]
};
__iconData$1.node;
function Chevron_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/chevron-right.svelte
var __iconData = {
	"name": "chevron-right",
	"size": 24,
	"node": [["path", { "d": "m9 18 6-6-6-6" }]]
};
__iconData.node;
function Chevron_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/Pagination.svelte
function Pagination($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { currentPage, hasNext, totalPages = null } = $$props;
		function pageHref(target) {
			const url = new URL(page.url.href);
			if (target <= 1) url.searchParams.delete("page");
			else url.searchParams.set("page", String(target));
			return `${url.pathname}${url.search}`;
		}
		$$renderer.push(`<div class="flex items-center justify-between gap-3 pt-4"><span class="text-xs text-text-muted tabular-nums">Page <strong class="text-text-secondary">${escape_html(currentPage)}</strong>`);
		if (totalPages) $$renderer.push(`<!--[0-->of ${escape_html(totalPages)}`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></span> <div class="flex items-center gap-2">`);
		if (currentPage > 1) {
			$$renderer.push(`<!--[0--><a${attr("href", pageHref(currentPage - 1))} class="btn btn-secondary py-1.5 px-3 text-xs">`);
			Chevron_left($$renderer, { class: "h-3.5 w-3.5" });
			$$renderer.push(`<!----> Previous</a>`);
		} else {
			$$renderer.push(`<!--[-1--><span class="btn btn-secondary py-1.5 px-3 text-xs opacity-40 pointer-events-none">`);
			Chevron_left($$renderer, { class: "h-3.5 w-3.5" });
			$$renderer.push(`<!----> Previous</span>`);
		}
		$$renderer.push(`<!--]--> `);
		if (hasNext) {
			$$renderer.push(`<!--[0--><a${attr("href", pageHref(currentPage + 1))} class="btn btn-secondary py-1.5 px-3 text-xs">Next `);
			Chevron_right($$renderer, { class: "h-3.5 w-3.5" });
			$$renderer.push(`<!----></a>`);
		} else {
			$$renderer.push(`<!--[-1--><span class="btn btn-secondary py-1.5 px-3 text-xs opacity-40 pointer-events-none">Next `);
			Chevron_right($$renderer, { class: "h-3.5 w-3.5" });
			$$renderer.push(`<!----></span>`);
		}
		$$renderer.push(`<!--]--></div></div>`);
	});
}
export { Pagination as t };

//# sourceMappingURL=Pagination.js.map