import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/external-link.svelte
var __iconData = {
	"name": "external-link",
	"size": 24,
	"node": [
		["path", { "d": "M15 3h6v6" }],
		["path", { "d": "M10 14 21 3" }],
		["path", { "d": "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }]
	]
};
__iconData.node;
function External_link($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { External_link as t };

//# sourceMappingURL=external-link.js.map