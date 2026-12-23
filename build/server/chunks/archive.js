import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/archive.svelte
var __iconData = {
	"name": "archive",
	"size": 24,
	"node": [
		["rect", {
			"width": "20",
			"height": "5",
			"x": "2",
			"y": "3",
			"rx": "1"
		}],
		["path", { "d": "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }],
		["path", { "d": "M10 12h4" }]
	]
};
__iconData.node;
function Archive($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Archive as t };

//# sourceMappingURL=archive.js.map