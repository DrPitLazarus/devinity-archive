import { g as escape_html, l as spread_props } from "../../chunks/server2.js";
import { n as page } from "../../chunks/state.js";
import { t as Icon } from "../../chunks/Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/house.svelte
var __iconData$1 = {
	"name": "house",
	"size": 24,
	"node": [["path", { "d": "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }], ["path", { "d": "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]],
	"aliases": ["home"]
};
__iconData$1.node;
function House($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/triangle-exclamation-point.svelte
var __iconData = {
	"name": "triangle-exclamation-point",
	"size": 24,
	"node": [
		["path", { "d": "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
		["path", { "d": "M12 9v4" }],
		["path", { "d": "M12 17h.01" }]
	],
	"aliases": ["alert-triangle", "triangle-alert"]
};
__iconData.node;
function Triangle_exclamation_point($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/+error.svelte
function _error($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		$$renderer.push(`<div class="panel max-w-lg mx-auto my-16 p-8 text-center space-y-4"><div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/15 text-danger">`);
		Triangle_exclamation_point($$renderer, { class: "h-6 w-6" });
		$$renderer.push(`<!----></div> <h1 class="text-2xl font-semibold">Error ${escape_html(page.status)}</h1> <p class="text-sm text-text-secondary">${escape_html(page.error?.message ?? "Something went wrong.")}</p> <a href="/" class="btn btn-primary">`);
		House($$renderer, { class: "h-4 w-4" });
		$$renderer.push(`<!----> Back to Archive</a></div>`);
	});
}
export { _error as default };

//# sourceMappingURL=_error.svelte.js.map