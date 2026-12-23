import { f as attr, g as escape_html, i as derived, l as spread_props, o as ensure_array_like, s as head, t as attr_class, u as stringify } from "../../../../chunks/server2.js";
import { n as page } from "../../../../chunks/state.js";
import { t as External_link } from "../../../../chunks/external-link.js";
import { t as Shield_exclamation_point } from "../../../../chunks/shield-exclamation-point.js";
import { t as Icon } from "../../../../chunks/Icon.js";
import { t as SteamAvatar } from "../../../../chunks/SteamAvatar.js";
import { t as RankBadge } from "../../../../chunks/RankBadge.js";
import { l as formatNumber, n as countryCodeToName, o as formatDate, t as countryCodeToFlag, u as formatPlaytime } from "../../../../chunks/format.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/ban.svelte
var __iconData$1 = {
	"name": "ban",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}], ["path", { "d": "M4.929 4.929 19.07 19.071" }]]
};
__iconData$1.node;
function Ban($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/copy.svelte
var __iconData = {
	"name": "copy",
	"size": 24,
	"node": [["rect", {
		"width": "14",
		"height": "14",
		"x": "8",
		"y": "8",
		"rx": "2",
		"ry": "2"
	}], ["path", { "d": "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]]
};
__iconData.node;
function Copy($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/CopyId.svelte
function CopyId($$renderer, $$props) {
	let { value, label } = $$props;
	$$renderer.push(`<button type="button"${attr("title", `Click to copy ${stringify(value)}`)} class="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-bg-base px-2.5 py-1 font-mono text-xs text-text-secondary transition-colors hover:border-brand/50 hover:text-text-primary cursor-pointer">`);
	if (label) $$renderer.push(`<!--[0--><span class="text-text-muted">${escape_html(label)}:</span>`);
	else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--> <span>${escape_html(value)}</span> `);
	$$renderer.push("<!--[-1-->");
	Copy($$renderer, { class: "h-3.5 w-3.5 opacity-60" });
	$$renderer.push(`<!--]--></button>`);
}
// src/routes/players/[steamId64]/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, children } = $$props;
		const totalPlaytime = derived(() => Number(data.player.playtime) + Number(data.br?.playtime ?? 0));
		const base = derived(() => `/players/${data.player.steamid64}`);
		const tabs = derived(() => [
			{
				href: base(),
				label: "Summary",
				exact: true
			},
			{
				href: `${base()}/flood`,
				label: "Flood",
				exact: false
			},
			{
				href: `${base()}/battle-royale`,
				label: "Battle Royale",
				exact: false
			},
			{
				href: `${base()}/activity`,
				label: "Activity",
				exact: false
			}
		]);
		function tabActive(href, exact) {
			return exact ? page.url.pathname === href : page.url.pathname.startsWith(href);
		}
		const hasSteamBans = derived(() => Boolean(data.steamBans && (data.steamBans.NumberOfVACBans > 0 || data.steamBans.NumberOfGameBans > 0)));
		head("om2i4o", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(data.player.nick || "Player")} — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><section class="panel p-5 sm:p-6"><div class="flex flex-col md:flex-row gap-5 justify-between"><div class="flex gap-4 min-w-0">`);
		SteamAvatar($$renderer, {
			src: data.steamProfile?.avatarfull,
			alt: `${stringify(data.player.nick)}'s avatar`,
			size: "lg"
		});
		$$renderer.push(`<!----> <div class="min-w-0 space-y-2"><div class="flex flex-wrap items-center gap-2"><h1 class="text-2xl font-bold truncate">${escape_html(data.player.nick || data.steamProfile?.personaname || "Unknown")}</h1> `);
		RankBadge($$renderer, { rank: data.player.viprank });
		$$renderer.push(`<!----> `);
		if (data.player.nationality) $$renderer.push(`<!--[0--><span class="badge bg-bg-elevated border-border-subtle text-text-secondary">${escape_html(countryCodeToFlag(data.player.nationality))} ${escape_html(countryCodeToName(data.player.nationality))}</span>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (data.steamProfile && data.steamProfile.personaname !== data.player.nick) $$renderer.push(`<!--[0--><p class="text-xs text-text-muted">Current Steam name: <span class="text-text-secondary">${escape_html(data.steamProfile.personaname)}</span></p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <p class="text-sm italic text-text-secondary">${escape_html(data.player.description ? `"${data.player.description}"` : "No profile description set.")}</p> <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted tabular-nums"><span>Joined ${escape_html(data.player.joined ? formatDate(data.player.joined) : "before 2015-03-31")}</span> <span>•</span> <span>${escape_html(formatPlaytime(totalPlaytime()))} total playtime</span> <span>•</span> <span>${escape_html(formatNumber(data.player.tokens))} tokens</span></div></div></div> <div class="flex flex-col gap-2.5 md:items-end shrink-0"><div class="flex flex-wrap gap-2 md:justify-end">`);
		CopyId($$renderer, {
			label: "ID64",
			value: data.player.steamid64
		});
		$$renderer.push(`<!----> `);
		CopyId($$renderer, {
			label: "ID32",
			value: data.player.steamid
		});
		$$renderer.push(`<!----></div> <div class="flex flex-wrap gap-2 md:justify-end"><a${attr("href", `https://steamcommunity.com/profiles/${stringify(data.player.steamid64)}`)} target="_blank" rel="noopener noreferrer" class="btn btn-secondary text-xs py-1.5 px-3">Steam `);
		External_link($$renderer, { class: "h-3 w-3 opacity-70" });
		$$renderer.push(`<!----></a> `);
		if (data.player.forum_id) {
			$$renderer.push(`<!--[0--><a${attr("href", `https://devinity.org/members/${stringify(data.player.forum_id)}`)} target="_blank" rel="noopener noreferrer" class="btn btn-secondary text-xs py-1.5 px-3" title="Historical Devinity forum link (may be offline)">Forum #${escape_html(data.player.forum_id)} `);
			External_link($$renderer, { class: "h-3 w-3 opacity-70" });
			$$renderer.push(`<!----></a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.player.infraction_count > 0) {
			$$renderer.push(`<!--[0--><a${attr("href", `/infractions/history?player=${stringify(encodeURIComponent(data.player.steamid))}`)} class="btn btn-secondary text-xs py-1.5 px-3 text-danger border-danger/30 hover:bg-danger/10">`);
			Shield_exclamation_point($$renderer, { class: "h-3.5 w-3.5" });
			$$renderer.push(`<!----> ${escape_html(data.player.infraction_count)} Infraction${escape_html(data.player.infraction_count === 1 ? "" : "s")}</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <a${attr("href", `/rounds?player=${stringify(encodeURIComponent(data.player.steamid))}`)} class="btn btn-secondary text-xs py-1.5 px-3">Rounds</a></div></div></div> `);
		if (data.currentBan) {
			$$renderer.push(`<!--[0--><div class="mt-4 rounded-lg border border-danger/35 bg-danger/10 px-4 py-3 text-sm flex items-start gap-3">`);
			Ban($$renderer, { class: "h-5 w-5 text-danger shrink-0 mt-0.5" });
			$$renderer.push(`<!----> <div class="space-y-0.5 min-w-0"><div class="font-semibold text-danger">Banned at snapshot (${escape_html(data.currentBan.is_permanent ? "Permanent" : `Until ${formatDate(data.currentBan.unban_at)}`)})</div> <p class="text-text-secondary break-words">“${escape_html(data.currentBan.clean_reason)}” — by <span class="text-text-primary">${escape_html(data.currentBan.clean_admin)}</span> `);
			if (data.currentBan.banned_at) $$renderer.push(`<!--[0-->on ${escape_html(formatDate(data.currentBan.banned_at))}`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></p></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (hasSteamBans() && data.steamBans) {
			$$renderer.push(`<!--[0--><div class="mt-3 rounded-lg border border-br/35 bg-br/10 px-4 py-2 text-xs text-br">Live Steam ban status: `);
			if (data.steamBans.NumberOfVACBans > 0) $$renderer.push(`<!--[0-->${escape_html(data.steamBans.NumberOfVACBans)} VAC ban(s).`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.steamBans.NumberOfGameBans > 0) $$renderer.push(`<!--[0-->${escape_html(data.steamBans.NumberOfGameBans)} game ban(s).`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> ${escape_html(data.steamBans.DaysSinceLastBan)} day(s) since last ban.</div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section> <nav class="flex gap-1.5 overflow-x-auto pb-1 border-b border-border-subtle" aria-label="Player sections"><!--[-->`);
		const each_array = ensure_array_like(tabs());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let tab = each_array[$$index];
			const active = derived(() => tabActive(tab.href, tab.exact));
			$$renderer.push(`<a${attr("href", tab.href)}${attr_class(`rounded-t-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap border-b-2 ${active() ? "border-brand text-brand bg-brand/5" : "border-transparent text-text-secondary hover:text-text-primary hover:bg-bg-hover/40"}`)}>${escape_html(tab.label)}</a>`);
		}
		$$renderer.push(`<!--]--></nav> `);
		children($$renderer);
		$$renderer.push(`<!----></div>`);
	});
}
export { _layout as default };

//# sourceMappingURL=_layout.svelte.js.map