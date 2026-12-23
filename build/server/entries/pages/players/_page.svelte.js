import { f as attr, g as escape_html, i as derived, o as ensure_array_like, s as head, u as stringify } from "../../../chunks/server2.js";
import { n as goto } from "../../../chunks/navigation.js";
import { t as Search } from "../../../chunks/search.js";
import { t as Trophy } from "../../../chunks/trophy.js";
import { t as Clock } from "../../../chunks/clock.js";
import { t as SteamAvatar } from "../../../chunks/SteamAvatar.js";
import { n as VIP_RANKS, t as RankBadge } from "../../../chunks/RankBadge.js";
import { t as Pagination } from "../../../chunks/Pagination.js";
import { a as formatCurrency, l as formatNumber, o as formatDate, t as countryCodeToFlag, u as formatPlaytime } from "../../../chunks/format.js";
// src/routes/players/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let q = "";
		let sort = "playtime";
		let rank = "";
		let country = "";
		const isBr = derived(() => sort.startsWith("br_"));
		const sortOptions = [
			{
				value: "playtime",
				label: "Flood: Playtime"
			},
			{
				value: "lastplayed",
				label: "Flood: Last Active"
			},
			{
				value: "cash",
				label: "Flood: Cash"
			},
			{
				value: "plvl",
				label: "Flood: Level"
			},
			{
				value: "damage",
				label: "Flood: Damage"
			},
			{
				value: "destroyed",
				label: "Flood: Props Destroyed"
			},
			{
				value: "achcount",
				label: "Flood: Achievements"
			},
			{
				value: "br_kills",
				label: "BR: Kills"
			},
			{
				value: "br_roundswon",
				label: "BR: Wins"
			},
			{
				value: "br_playtime",
				label: "BR: Playtime"
			},
			{
				value: "br_kd",
				label: "BR: K/D (10+ rounds)"
			}
		];
		function applyFilters(e) {
			e?.preventDefault();
			const sp = new URLSearchParams();
			q.trim();
			country.trim();
			goto(`/players${sp.toString() ? `?${sp.toString()}` : ""}`);
		}
		head("wtkzqx", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Players — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Trophy($$renderer, { class: "h-6 w-6 text-brand" });
		$$renderer.push(`<!----> Players &amp; Leaderboards</h1> <p class="text-sm text-text-secondary mt-1">Search by nickname, SteamID32, SteamID64, or Steam profile URL. `);
		if (data.steamApiEnabled) $$renderer.push(`<!--[0-->Vanity URLs supported.`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></p></div> <a href="/players?sort=lastplayed" class="btn btn-secondary text-xs">`);
		Clock($$renderer, { class: "h-3.5 w-3.5" });
		$$renderer.push(`<!----> Most Recent at Snapshot</a></div> <form class="panel p-4 grid grid-cols-1 md:grid-cols-[1fr_200px_160px_100px_auto] gap-3 items-end"><div><label for="player-q" class="block text-xs font-medium text-text-muted mb-1">Search</label> <div class="relative">`);
		Search($$renderer, { class: "pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" });
		$$renderer.push(`<!----> <input id="player-q" type="search"${attr("value", q)} placeholder="Nickname, STEAM_0:0:..., 7656119..." class="input-field w-full pl-8"/></div></div> <div><label for="player-sort" class="block text-xs font-medium text-text-muted mb-1">Sort / Board</label> `);
		$$renderer.select({
			id: "player-sort",
			value: sort,
			onchange: () => applyFilters(),
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(sortOptions);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let opt = each_array[$$index];
				$$renderer.option({ value: opt.value }, ($$renderer) => {
					$$renderer.push(`${escape_html(opt.label)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</div> <div><label for="player-rank" class="block text-xs font-medium text-text-muted mb-1">Rank</label> `);
		$$renderer.select({
			id: "player-rank",
			value: rank,
			onchange: () => applyFilters(),
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`All Ranks`);
			});
			$$renderer.push(`<!--[-->`);
			const each_array_1 = ensure_array_like(Object.values(VIP_RANKS));
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let r = each_array_1[$$index_1];
				$$renderer.option({ value: String(r.rank) }, ($$renderer) => {
					$$renderer.push(`${escape_html(r.name)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</div> <div><label for="player-country" class="block text-xs font-medium text-text-muted mb-1">Country</label> <input id="player-country" type="text" maxlength="2"${attr("value", country)} placeholder="US" class="input-field w-full uppercase font-mono"/></div> <button type="submit" class="btn btn-primary">Filter</button></form> <div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th class="w-12">#</th><th>Player</th><th>Rank</th>`);
		if (isBr()) $$renderer.push(`<!--[0--><th class="text-right">Kills</th> <th class="text-right">Deaths</th> <th class="text-right">K/D</th> <th class="text-right">Wins</th> <th class="text-right">BR Playtime</th>`);
		else $$renderer.push(`<!--[-1--><th class="text-right">Level</th> <th class="text-right">Playtime</th> <th class="text-right">Cash</th> <th class="text-right">Damage</th> <th class="text-right">Ach.</th> <th class="text-right">Last Played</th>`);
		$$renderer.push(`<!--]--></tr></thead><tbody>`);
		if (data.rows.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="9" class="py-12 text-center text-text-muted">No matching players found.</td></tr>`);
		else {
			$$renderer.push(`<!--[-1--><!--[-->`);
			const each_array_2 = ensure_array_like(data.rows);
			for (let idx = 0, $$length = each_array_2.length; idx < $$length; idx++) {
				let p = each_array_2[idx];
				$$renderer.push(`<tr><td class="font-mono text-xs text-text-muted tabular-nums">${escape_html((data.page - 1) * data.pageSize + idx + 1)}</td><td><div class="flex items-center gap-2.5 min-w-0">`);
				SteamAvatar($$renderer, {
					src: p.steamid64 ? data.avatars[p.steamid64] : null,
					alt: p.nick || "Unknown",
					size: "sm"
				});
				$$renderer.push(`<!----> <div class="min-w-0">`);
				if (p.steamid64) {
					$$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(p.steamid64)}`)} class="font-medium text-text-primary hover:text-brand transition-colors">`);
					if (p.nationality) $$renderer.push(`<!--[0--><span class="mr-1"${attr("title", p.nationality)}>${escape_html(countryCodeToFlag(p.nationality))}</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->${escape_html(p.nick || "Unknown")}</a>`);
				} else {
					$$renderer.push(`<!--[-1--><span class="font-medium text-text-secondary">`);
					if (p.nationality) $$renderer.push(`<!--[0--><span class="mr-1"${attr("title", p.nationality)}>${escape_html(countryCodeToFlag(p.nationality))}</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->${escape_html(p.nick || "Unknown")}</span>`);
				}
				$$renderer.push(`<!--]--> <div class="font-mono text-[11px] text-text-muted">${escape_html(p.steamid)}</div></div> `);
				if (p.isbanned) $$renderer.push(`<!--[0--><span class="badge bg-danger/15 text-danger border-danger/30 text-[10px]">Banned</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div></td><td>`);
				RankBadge($$renderer, {
					rank: p.viprank,
					short: true
				});
				$$renderer.push(`<!----></td>`);
				if (isBr()) $$renderer.push(`<!--[0--><td class="text-right font-mono tabular-nums text-br">${escape_html(formatNumber(p.br_kills))}</td> <td class="text-right font-mono tabular-nums text-text-secondary">${escape_html(formatNumber(p.br_deaths))}</td> <td class="text-right font-mono tabular-nums">${escape_html(Number(p.br_kd ?? 0).toFixed(2))}</td> <td class="text-right font-mono tabular-nums">${escape_html(formatNumber(p.br_roundswon))}</td> <td class="text-right font-mono tabular-nums text-text-secondary">${escape_html(formatPlaytime(p.br_playtime))}</td>`);
				else $$renderer.push(`<!--[-1--><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(p.plvl))}</td> <td class="text-right font-mono tabular-nums text-brand">${escape_html(formatPlaytime(p.playtime))}</td> <td class="text-right font-mono tabular-nums">${escape_html(formatCurrency(p.cash))}</td> <td class="text-right font-mono tabular-nums text-text-secondary">${escape_html(formatNumber(p.damage))}</td> <td class="text-right font-mono tabular-nums">${escape_html(p.achcount)}/73</td> <td class="text-right font-mono text-xs tabular-nums text-text-muted">${escape_html(formatDate(p.lastplayed))}</td>`);
				$$renderer.push(`<!--]--></tr>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></tbody></table></div></div> `);
		Pagination($$renderer, {
			currentPage: data.page,
			hasNext: data.hasNext
		});
		$$renderer.push(`<!----></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map