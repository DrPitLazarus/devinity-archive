import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/box.svelte
var __iconData = {
	"name": "box",
	"size": 24,
	"node": [
		["path", { "d": "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" }],
		["path", { "d": "m3.3 7 8.7 5 8.7-5" }],
		["path", { "d": "M12 22V12" }]
	]
};
__iconData.node;
function Box($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Box as t };

//# sourceMappingURL=box.js.map