import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/clock.svelte
var __iconData = {
	"name": "clock",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}], ["path", { "d": "M12 6v6l4 2" }]]
};
__iconData.node;
function Clock($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Clock as t };

//# sourceMappingURL=clock.js.map