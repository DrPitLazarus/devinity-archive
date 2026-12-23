import { s as head, t as attr_class } from "../../../chunks/server2.js";
import { n as page } from "../../../chunks/state.js";
import { t as Shield_exclamation_point } from "../../../chunks/shield-exclamation-point.js";
// src/routes/infractions/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { children } = $$props;
		head("4rh1kc", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Infractions — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Shield_exclamation_point($$renderer, { class: "h-6 w-6 text-danger" });
		$$renderer.push(`<!----> Infractions &amp; Bans</h1> <p class="text-sm text-text-secondary mt-1">Browse archived bans, kicks, and warnings across Flood, Battle Royale, and Jailbreak.</p></div> <div class="flex gap-1.5 border-b border-border-subtle pb-1"><a href="/infractions/history"${attr_class(`rounded-t-lg px-4 py-2 text-sm font-medium border-b-2 transition-colors ${page.url.pathname.includes("/history") ? "border-brand text-brand bg-brand/5" : "border-transparent text-text-secondary hover:text-text-primary"}`)}>History</a> <a href="/infractions/bans"${attr_class(`rounded-t-lg px-4 py-2 text-sm font-medium border-b-2 transition-colors ${page.url.pathname.includes("/bans") ? "border-danger text-danger bg-danger/5" : "border-transparent text-text-secondary hover:text-text-primary"}`)}>Snapshot Bans</a></div> `);
		children($$renderer);
		$$renderer.push(`<!----></div>`);
	});
}
export { _layout as default };

//# sourceMappingURL=_layout.svelte.js.map