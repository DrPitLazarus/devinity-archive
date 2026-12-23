import { f as attr, g as escape_html, o as ensure_array_like, s as head, u as stringify } from "../../../chunks/server2.js";
import "../../../chunks/navigation.js";
import { t as Swords } from "../../../chunks/swords.js";
import { t as Pagination } from "../../../chunks/Pagination.js";
import { n as FLOOD_EVENTS, o as formatEventName, r as FLOOD_SERVERS } from "../../../chunks/constants.js";
import { c as formatDuration, l as formatNumber, s as formatDateTime } from "../../../chunks/format.js";
// src/routes/rounds/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let server = "";
		let event = "";
		let endtype = "";
		let player = "";
		let beforeId = "";
		let afterDate = "";
		let beforeDate = "";
		let minPlayers = "";
		let maxPlayers = "";
		let sort = "id_desc";
		let includeTest = false;
		head("r0hlz6", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Rounds — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Swords($$renderer, { class: "h-6 w-6 text-info" });
		$$renderer.push(`<!----> Flood Round Browser</h1> <p class="text-sm text-text-secondary mt-1">269,065 recorded Flood rounds from May 2019 to Oct 2024. Click any round for the full scoreboard, props, and weapons.</p></div> <form class="panel p-4 space-y-3"><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"><div><label for="rd-id" class="block text-xs font-medium text-text-muted mb-1">Max Round ID</label> <input id="rd-id" type="number"${attr("value", beforeId)} placeholder="e.g. 250000" class="input-field w-full"/></div> <div><label for="rd-player" class="block text-xs font-medium text-text-muted mb-1">Player (SteamID / Exact Nick)</label> <input id="rd-player" type="text"${attr("value", player)} placeholder="STEAM_0:..." class="input-field w-full"/></div> <div><label for="rd-server" class="block text-xs font-medium text-text-muted mb-1">Server</label> `);
		$$renderer.select({
			id: "rd-server",
			value: server,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`All Production Servers`);
			});
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(FLOOD_SERVERS);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let srv = each_array[$$index];
				$$renderer.option({ value: srv }, ($$renderer) => {
					$$renderer.push(`${escape_html(srv)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</div> <div><label for="rd-event" class="block text-xs font-medium text-text-muted mb-1">Event</label> `);
		$$renderer.select({
			id: "rd-event",
			value: event,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`All Events`);
			});
			$$renderer.push(`<!--[-->`);
			const each_array_1 = ensure_array_like(FLOOD_EVENTS);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let ev = each_array_1[$$index_1];
				$$renderer.option({ value: ev.key }, ($$renderer) => {
					$$renderer.push(`${escape_html(ev.label)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</div> <div><label for="rd-from" class="block text-xs font-medium text-text-muted mb-1">From Date</label> <input id="rd-from" type="date"${attr("value", afterDate)} class="input-field w-full"/></div> <div><label for="rd-to" class="block text-xs font-medium text-text-muted mb-1">To Date</label> <input id="rd-to" type="date"${attr("value", beforeDate)} class="input-field w-full"/></div> <div><label for="rd-end" class="block text-xs font-medium text-text-muted mb-1">End Type</label> `);
		$$renderer.select({
			id: "rd-end",
			value: endtype,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`Any`);
			});
			$$renderer.option({ value: "winner" }, ($$renderer) => {
				$$renderer.push(`Winner`);
			});
			$$renderer.option({ value: "timeup" }, ($$renderer) => {
				$$renderer.push(`Time Up`);
			});
		});
		$$renderer.push(`</div> <div><label for="rd-sort" class="block text-xs font-medium text-text-muted mb-1">Sort</label> `);
		$$renderer.select({
			id: "rd-sort",
			value: sort,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "id_desc" }, ($$renderer) => {
				$$renderer.push(`Newest First`);
			});
			$$renderer.option({ value: "id_asc" }, ($$renderer) => {
				$$renderer.push(`Oldest First`);
			});
			$$renderer.option({ value: "duration_desc" }, ($$renderer) => {
				$$renderer.push(`Longest Duration`);
			});
			$$renderer.option({ value: "players_desc" }, ($$renderer) => {
				$$renderer.push(`Most Players`);
			});
			$$renderer.option({ value: "players_asc" }, ($$renderer) => {
				$$renderer.push(`Fewest Players`);
			});
		});
		$$renderer.push(`</div> <div class="grid grid-cols-2 gap-2"><div><label for="rd-min-ply" class="block text-xs font-medium text-text-muted mb-1">Min Players</label> <input id="rd-min-ply" type="number" min="0" max="1000"${attr("value", minPlayers)} placeholder="0" class="input-field w-full"/></div> <div><label for="rd-max-ply" class="block text-xs font-medium text-text-muted mb-1">Max Players</label> <input id="rd-max-ply" type="number" min="0" max="1000"${attr("value", maxPlayers)} placeholder="Any" class="input-field w-full"/></div></div></div> <div class="flex flex-wrap items-center justify-between gap-3 pt-1"><label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer"><input type="checkbox"${attr("checked", includeTest, true)} class="accent-brand"/> Include TEST server rounds</label> <div class="flex gap-2"><a href="/rounds" class="btn btn-secondary text-xs">Reset</a> <button type="submit" class="btn btn-primary text-xs">Filter</button></div></div></form> `);
		if (data.playerNotFound) $$renderer.push(`<!--[0--><div class="rounded-lg border border-br/40 bg-br/10 px-4 py-2.5 text-xs text-br">No player matched "${escape_html(data.filters.player)}". Try pasting their SteamID32 or SteamID64.</div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Round</th><th>Date</th><th>Server</th><th>Event</th><th>End Type</th><th class="text-right">Players</th><th class="text-right">Duration</th></tr></thead><tbody>`);
		if (data.rows.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="7" class="py-10 text-center text-text-muted">No rounds matched your filters.</td></tr>`);
		else {
			$$renderer.push(`<!--[-1--><!--[-->`);
			const each_array_2 = ensure_array_like(data.rows);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let r = each_array_2[$$index_2];
				$$renderer.push(`<tr><td class="font-mono"><a${attr("href", `/rounds/${stringify(r.id)}`)} class="text-brand font-medium hover:underline">#${escape_html(formatNumber(r.id))}</a></td><td class="font-mono text-xs text-text-muted whitespace-nowrap">${escape_html(formatDateTime(r.date))}</td><td><span class="badge bg-bg-elevated border-border-subtle">${escape_html(r.server)}</span></td><td class="text-xs">${escape_html(formatEventName(r.event))}</td><td class="text-xs text-text-muted capitalize">${escape_html(r.endtype ?? "—")}</td><td class="text-right font-mono tabular-nums">${escape_html(r.playercount)}</td><td class="text-right font-mono tabular-nums text-text-secondary">${escape_html(formatDuration(r.duration))}</td></tr>`);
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