import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/swords.svelte
var __iconData = {
	"name": "swords",
	"size": 24,
	"node": [
		["path", { "d": "m13 19 6-6" }],
		["path", { "d": "M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5" }],
		["path", { "d": "m14.828 6.172 2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586" }],
		["path", { "d": "m16 16 4 4" }],
		["path", { "d": "m19 21 2-2" }],
		["path", { "d": "m5 14 4 4" }],
		["path", { "d": "m5 21-2-2" }],
		["path", { "d": "M7.5 16.5 4 20" }]
	]
};
__iconData.node;
function Swords($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Swords as t };

//# sourceMappingURL=swords.js.map