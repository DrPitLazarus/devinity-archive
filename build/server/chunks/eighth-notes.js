import { l as spread_props } from "./server2.js";
import { t as Icon } from "./Icon.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/eighth-notes.svelte
var __iconData = {
	"name": "eighth-notes",
	"size": 24,
	"node": [
		["path", { "d": "M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19" }],
		["circle", {
			"cx": "18",
			"cy": "16",
			"r": "3"
		}],
		["circle", {
			"cx": "6",
			"cy": "19",
			"r": "3"
		}]
	],
	"aliases": ["music"]
};
__iconData.node;
function Eighth_notes($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Eighth_notes as t };

//# sourceMappingURL=eighth-notes.js.map