import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/chart-column.svelte
var __iconData = {
	"name": "chart-column",
	"size": 24,
	"node": [
		["path", { "d": "M3 3v16a2 2 0 0 0 2 2h16" }],
		["path", { "d": "M18 17V9" }],
		["path", { "d": "M13 17V5" }],
		["path", { "d": "M8 17v-3" }]
	],
	"aliases": ["bar-chart-3"]
};
__iconData.node;
function Chart_column($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Chart_column as t };

//# sourceMappingURL=chart-column.js.map