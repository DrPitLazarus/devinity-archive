import { f as attr, g as escape_html, i as derived, l as spread_props, o as ensure_array_like, s as head, t as attr_class } from "../../chunks/server2.js";
import { n as page, t as navigating } from "../../chunks/state.js";
import { t as Icon } from "../../chunks/Icon.js";
import "../../chunks/navigation.js";
import { t as Search } from "../../chunks/search.js";
import "../../chunks/RankBadge.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/menu.svelte
var __iconData = {
	"name": "menu",
	"size": 24,
	"node": [
		["path", { "d": "M4 5h16" }],
		["path", { "d": "M4 12h16" }],
		["path", { "d": "M4 19h16" }]
	]
};
__iconData.node;
function Menu($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/GlobalSearch.svelte
function GlobalSearch($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let query = "";
		$$renderer.push(`<div class="relative w-full max-w-xs"><form class="relative">`);
		Search($$renderer, { class: "pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" });
		$$renderer.push(`<!----> <input type="search"${attr("value", query)} placeholder="Search player or SteamID..." class="input-field w-full pl-8 pr-3 py-1.5 text-xs" aria-label="Search players"/></form> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	});
}
// src/routes/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, children } = $$props;
		const navLinks = [
			{
				href: "/players",
				label: "Players"
			},
			{
				href: "/rounds",
				label: "Rounds"
			},
			{
				href: "/stats",
				label: "Stats"
			},
			{
				href: "/props",
				label: "Props"
			},
			{
				href: "/weapons",
				label: "Weapons"
			},
			{
				href: "/infractions/history",
				match: "/infractions",
				label: "Infractions"
			},
			{
				href: "/staff",
				label: "Staff"
			},
			{
				href: "/songs",
				label: "Songs"
			},
			{
				href: "/archive",
				label: "Archive"
			}
		];
		function isActive(href, match) {
			const target = match ?? href;
			return page.url.pathname === target || page.url.pathname.startsWith(`${target}/`);
		}
		head("12qhfyh", $$renderer, ($$renderer) => {
			$$renderer.push(`<meta name="description" content="Historical archive of Devinity Garry's Mod Flood &amp; Battle Royale servers (2013–2024)."/>`);
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="min-h-dvh flex flex-col">`);
		if (navigating.to) $$renderer.push(`<!--[0--><div class="fixed inset-x-0 top-0 z-50 h-0.5 bg-brand/25 overflow-hidden" aria-hidden="true"><div class="h-full w-1/3 bg-brand animate-pulse"></div></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <header class="sticky top-0 z-40 border-b border-border-subtle bg-bg-base/85 backdrop-blur-md"><div class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6"><div class="flex items-center gap-6 min-w-0"><a href="/" class="flex items-center gap-2.5 shrink-0 group"><img src="/archive/devinity_logo_full_white.svg" alt="Devinity" class="h-6 w-auto opacity-95 group-hover:opacity-100 transition-opacity"/> <span class="rounded border border-brand/30 bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">Archive</span></a> <nav class="hidden lg:flex items-center gap-1" aria-label="Primary"><!--[-->`);
		const each_array = ensure_array_like(navLinks);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let link = each_array[$$index];
			const active = derived(() => isActive(link.href, link.match));
			$$renderer.push(`<a${attr("href", link.href)}${attr_class(`rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${active() ? "bg-bg-elevated text-brand" : "text-text-secondary hover:bg-bg-hover/60 hover:text-text-primary"}`)}>${escape_html(link.label)}</a>`);
		}
		$$renderer.push(`<!--]--></nav></div> <div class="hidden sm:flex items-center gap-3 flex-1 justify-end max-w-xs">`);
		GlobalSearch($$renderer, {});
		$$renderer.push(`<!----></div> <button type="button" class="lg:hidden btn btn-ghost p-2" aria-label="Toggle menu">`);
		$$renderer.push("<!--[-1-->");
		Menu($$renderer, { class: "h-5 w-5" });
		$$renderer.push(`<!--]--></button></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></header> <main class="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8">`);
		if (!data.dbConfigured && page.url.pathname !== "/archive") $$renderer.push(`<!--[0--><div class="mb-6 rounded-lg border border-br/40 bg-br/10 px-4 py-3 text-sm text-br"><strong>DATABASE_URL is not configured.</strong> Set <code class="font-mono text-xs bg-bg-base/60 px-1.5 py-0.5 rounded">DATABASE_URL</code> (pointing to your read-only <code class="font-mono text-xs">devinity_reader</code> role) to load archived data.</div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		children($$renderer);
		$$renderer.push(`<!----></main> <footer class="border-t border-border-subtle bg-bg-surface/40 mt-10"><div class="mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl px-4 sm:px-6 py-4 text-xs text-text-muted"><span>Devinity Historical Archive · Read-only snapshot (${escape_html(data.snapshotDateLabel)})</span> <div class="flex items-center gap-4"><span>Flood &amp; Battle Royale · 2013–2024</span> <a href="/archive" class="hover:text-text-primary transition-colors">Provenance</a></div></div></footer></div>`);
	});
}
export { _layout as default };

//# sourceMappingURL=_layout.svelte.js.map