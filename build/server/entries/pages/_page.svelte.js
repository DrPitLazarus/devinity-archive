import { f as attr, g as escape_html, i as derived, l as spread_props, o as ensure_array_like, s as head, t as attr_class, u as stringify } from "../../chunks/server2.js";
import "../../chunks/navigation.js";
import { t as Icon } from "../../chunks/Icon.js";
import { t as Swords } from "../../chunks/swords.js";
import { t as Chart_column } from "../../chunks/chart-column.js";
import { t as Box } from "../../chunks/box.js";
import { t as Crosshair } from "../../chunks/crosshair.js";
import { t as Shield_exclamation_point } from "../../chunks/shield-exclamation-point.js";
import { t as Shield_check } from "../../chunks/shield-check.js";
import { t as Eighth_notes } from "../../chunks/eighth-notes.js";
import { t as Archive } from "../../chunks/archive.js";
import { t as Search } from "../../chunks/search.js";
import { t as Clock } from "../../chunks/clock.js";
import { t as StatCard } from "../../chunks/StatCard.js";
import { i as formatCompact, l as formatNumber, u as formatPlaytime } from "../../chunks/format.js";
import { i as SNAPSHOT_DATE_LABEL, t as DPL_SNAPSHOT_DATE_LABEL } from "../../chunks/constants.js";
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/arrow-right.svelte
var __iconData$1 = {
	"name": "arrow-right",
	"size": 24,
	"node": [["path", { "d": "M5 12h14" }], ["path", { "d": "m12 5 7 7-7 7" }]]
};
__iconData$1.node;
function Arrow_right($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/.pnpm/@lucide+svelte@1.94.0_svelte@5.63.0/node_modules/@lucide/svelte/dist/icons/users.svelte
var __iconData = {
	"name": "users",
	"size": 24,
	"node": [
		["path", { "d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
		["path", { "d": "M16 3.128a4 4 0 0 1 0 7.744" }],
		["path", { "d": "M22 21v-2a4 4 0 0 0-3-3.87" }],
		["circle", {
			"cx": "9",
			"cy": "7",
			"r": "4"
		}]
	]
};
__iconData.node;
function Users($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let searchInput = "";
		const cards = derived(() => [
			{
				href: "/players",
				title: "Players & Leaderboards",
				desc: data.overview ? `${formatNumber(data.overview.totalPlayers)} Flood & ${formatNumber(data.overview.brPlayers)} Battle Royale profiles.` : "Search by nickname, SteamID32, SteamID64, or Steam profile URL.",
				icon: Users,
				accent: "text-brand bg-brand/10 border-brand/25"
			},
			{
				href: "/rounds",
				title: "Round Browser",
				desc: data.overview ? `Explore ${formatNumber(data.overview.totalRounds)} Flood rounds with full player, prop & weapon scoreboards.` : "Browse per-round scoreboards, MVPs, props spawned, and weapon accuracy.",
				icon: Swords,
				accent: "text-info bg-info/10 border-info/25"
			},
			{
				href: "/stats",
				title: "Server Statistics",
				desc: data.overview ? `Lifetime KPIs, event breakdowns & ${formatNumber(data.overview.serverStatsSnapshots)} historical snapshots (2017–2024).` : "Historical server growth, event counts, round durations, and cash distributions.",
				icon: Chart_column,
				accent: "text-brand bg-brand/10 border-brand/25"
			},
			{
				href: "/props",
				title: "Prop Catalog & Trends",
				desc: data.overview ? `203 props with stats, old catalog diffs & ${formatNumber(data.overview.propStatsSnapshots)} multi-year snapshots.` : "Inspect prop prices, health, floatability, and usage trends over time.",
				icon: Box,
				accent: "text-purple bg-purple/10 border-purple/25"
			},
			{
				href: "/weapons",
				title: "Weapon Stats",
				desc: "All 75 Flood weapons with damage, RPM, prices, shots, hits, and accuracy.",
				icon: Crosshair,
				accent: "text-br bg-br/10 border-br/25"
			},
			{
				href: "/infractions/history",
				title: "Infractions & Bans",
				desc: data.overview ? `${formatNumber(data.overview.totalInfractions)} historic infractions and ${formatNumber(data.overview.totalBans)} snapshot bans.` : "Search historic bans, kicks, warnings across Flood, BR, and Jailbreak.",
				icon: Shield_exclamation_point,
				accent: "text-danger bg-danger/10 border-danger/25"
			},
			{
				href: "/staff",
				title: "Staff History",
				desc: "Final snapshot staff alongside historical moderators and admins derived from logs.",
				icon: Shield_check,
				accent: "text-info bg-info/10 border-info/25"
			},
			{
				href: "/songs",
				title: "Songs & Requests",
				desc: data.overview ? `${formatNumber(data.overview.totalSongs)} normal, ${formatNumber(data.overview.totalSummerSongs)} summer & ${formatNumber(data.overview.totalSongRequests)} archived requests.` : "Browse archived playlists, votes, and 2016–2017 song moderation logs.",
				icon: Eighth_notes,
				accent: "text-purple bg-purple/10 border-purple/25"
			},
			{
				href: "/archive",
				title: "Archive Provenance",
				desc: "Loadscreen credits, export metadata, table row counts, and archive notes.",
				icon: Archive,
				accent: "text-text-secondary bg-bg-elevated border-border-subtle"
			}
		]);
		head("1uha8ag", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Devinity Archive — Flood &amp; Battle Royale (2013–2024)</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-8"><section class="panel relative overflow-hidden p-6 sm:p-10"><div class="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/10 blur-3xl"></div> <div class="relative max-w-2xl space-y-5"><div class="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">`);
		Clock($$renderer, { class: "h-3.5 w-3.5" });
		$$renderer.push(`<!----> Frozen Snapshot · ${escape_html(SNAPSHOT_DATE_LABEL)} (dpl trends through ${escape_html(DPL_SNAPSHOT_DATE_LABEL)})</div> <h1 class="text-3xl sm:text-4xl font-bold tracking-tight">Devinity <span class="text-brand">Historical Archive</span></h1> <p class="text-sm sm:text-base text-text-secondary leading-relaxed">Read-only preservation of Devinity's Garry's Mod Flood and Battle Royale databases — uniting player profiles, 269k+ rounds, moderation history, playlists, and over 7 years of server snapshots.</p> <form class="flex flex-col sm:flex-row gap-2.5 pt-1"><div class="relative flex-1">`);
		Search($$renderer, { class: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" });
		$$renderer.push(`<!----> <input type="search"${attr("value", searchInput)} placeholder="Search nickname, STEAM_0:X:Y, SteamID64, or Steam profile URL..." class="input-field w-full pl-9 py-2.5"/></div> <button type="submit" class="btn btn-primary px-5 py-2.5">Find Player `);
		Arrow_right($$renderer, { class: "h-4 w-4" });
		$$renderer.push(`<!----></button></form></div></section> `);
		if (data.overview) {
			$$renderer.push(`<!--[0--><section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">`);
			StatCard($$renderer, {
				label: "Flood Players",
				value: formatCompact(data.overview.totalPlayers),
				sub: `${stringify(formatNumber(data.overview.playersLastYear))} active in final year`,
				accent: "brand"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Flood Rounds",
				value: formatNumber(data.overview.totalRounds),
				sub: `Avg ${stringify(data.overview.avgRoundDuration)}s fight phase`
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Total Playtime",
				value: formatPlaytime(data.overview.totalPlaytimeSec).split(" ")[0],
				sub: `${stringify(formatCompact(data.overview.totalSessions))} sessions logged`,
				accent: "info"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Battle Royale Kills",
				value: formatCompact(data.overview.totalBrKills),
				sub: `${stringify(formatNumber(data.overview.brPlayers))} BR players`,
				accent: "br"
			});
			$$renderer.push(`<!----></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><!--[-->`);
		const each_array = ensure_array_like(cards());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let card = each_array[$$index];
			$$renderer.push(`<a${attr("href", card.href)} class="panel group p-5 flex flex-col gap-3 transition-all hover:border-border-strong hover:bg-bg-elevated/70"><div class="flex items-center justify-between"><div${attr_class(`flex h-10 w-10 items-center justify-center rounded-lg border ${stringify(card.accent)}`)}>`);
			if (card.icon) {
				$$renderer.push("<!--[-->");
				card.icon($$renderer, { class: "h-5 w-5" });
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
			$$renderer.push(`</div> `);
			Arrow_right($$renderer, { class: "h-4 w-4 text-text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand" });
			$$renderer.push(`<!----></div> <div><h2 class="font-semibold text-text-primary">${escape_html(card.title)}</h2> <p class="mt-1 text-xs text-text-secondary leading-relaxed">${escape_html(card.desc)}</p></div></a>`);
		}
		$$renderer.push(`<!--]--></section></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map