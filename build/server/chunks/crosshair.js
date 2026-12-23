import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/crosshair.svelte
var __iconData = {
	"name": "crosshair",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "10"
		}],
		["line", {
			"x1": "22",
			"x2": "18",
			"y1": "12",
			"y2": "12"
		}],
		["line", {
			"x1": "6",
			"x2": "2",
			"y1": "12",
			"y2": "12"
		}],
		["line", {
			"x1": "12",
			"x2": "12",
			"y1": "6",
			"y2": "2"
		}],
		["line", {
			"x1": "12",
			"x2": "12",
			"y1": "22",
			"y2": "18"
		}]
	]
};
__iconData.node;
function Crosshair($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Crosshair as t };

//# sourceMappingURL=crosshair.js.map