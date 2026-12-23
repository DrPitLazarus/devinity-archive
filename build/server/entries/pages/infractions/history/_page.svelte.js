import { f as attr, g as escape_html, i as derived, o as ensure_array_like, t as attr_class, u as stringify } from "../../../../chunks/server2.js";
import "../../../../chunks/navigation.js";
import { t as Pagination } from "../../../../chunks/Pagination.js";
import { o as formatDate, s as formatDateTime } from "../../../../chunks/format.js";
// src/routes/infractions/history/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let player = "";
		let admin = "";
		let type = "";
		let cluster = "";
		let unban = "all";
		let dateFrom = "";
		let dateTo = "";
		let reason = "";
		let hideAc = false;
		let hideVk = false;
		let includeRemoved = false;
		let useCurrentAdminNames = false;
		let expanded = null;
		const currentStaff = derived(() => data.admins.filter((a) => a.current_viprank >= 5));
		const formerStaff = derived(() => data.admins.filter((a) => a.current_viprank < 5));
		function clusterBadge(c) {
			if (c === "flood") return "FM";
			if (c === "battleroyale") return "BR";
			if (c === "jailbreak") return "JB";
			return c.toUpperCase();
		}
		$$renderer.push(`<div class="space-y-4"><form class="panel p-4 space-y-3"><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"><div><label for="inf-player" class="block text-xs font-medium text-text-muted mb-1">Player / SteamID</label> <input id="inf-player" type="text"${attr("value", player)} placeholder="Nick or STEAM_0:..." class="input-field w-full"/></div> <div><label for="inf-admin" class="block text-xs font-medium text-text-muted mb-1">Admin</label> `);
		$$renderer.select({
			id: "inf-admin",
			value: admin,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`All Admins`);
			});
			if (currentStaff().length > 0) {
				$$renderer.push(`<!--[0--><optgroup label="Snapshot Staff"><!--[-->`);
				const each_array = ensure_array_like(currentStaff());
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let a = each_array[$$index];
					$$renderer.option({ value: a.steamid }, ($$renderer) => {
						$$renderer.push(`${escape_html(a.nick)} (${escape_html(a.infraction_count)})`);
					});
				}
				$$renderer.push(`<!--]--></optgroup>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
			if (formerStaff().length > 0) {
				$$renderer.push(`<!--[0--><optgroup label="Former / Historical Staff"><!--[-->`);
				const each_array_1 = ensure_array_like(formerStaff());
				for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
					let a = each_array_1[$$index_1];
					$$renderer.option({ value: a.steamid }, ($$renderer) => {
						$$renderer.push(`${escape_html(a.nick)} (${escape_html(a.infraction_count)})`);
					});
				}
				$$renderer.push(`<!--]--></optgroup>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</div> <div><label for="inf-type" class="block text-xs font-medium text-text-muted mb-1">Type</label> `);
		$$renderer.select({
			id: "inf-type",
			value: type,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`All Types`);
			});
			$$renderer.option({ value: "ban" }, ($$renderer) => {
				$$renderer.push(`Ban`);
			});
			$$renderer.option({ value: "kick" }, ($$renderer) => {
				$$renderer.push(`Kick`);
			});
			$$renderer.option({ value: "warning" }, ($$renderer) => {
				$$renderer.push(`Warning`);
			});
		});
		$$renderer.push(`</div> <div><label for="inf-cluster" class="block text-xs font-medium text-text-muted mb-1">Mode</label> `);
		$$renderer.select({
			id: "inf-cluster",
			value: cluster,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "" }, ($$renderer) => {
				$$renderer.push(`All Modes`);
			});
			$$renderer.option({ value: "flood" }, ($$renderer) => {
				$$renderer.push(`Flood`);
			});
			$$renderer.option({ value: "battleroyale" }, ($$renderer) => {
				$$renderer.push(`Battle Royale`);
			});
			$$renderer.option({ value: "jailbreak" }, ($$renderer) => {
				$$renderer.push(`Jailbreak`);
			});
		});
		$$renderer.push(`</div> <div><label for="inf-unban" class="block text-xs font-medium text-text-muted mb-1">Ban Duration</label> `);
		$$renderer.select({
			id: "inf-unban",
			value: unban,
			class: "input-field w-full"
		}, ($$renderer) => {
			$$renderer.option({ value: "all" }, ($$renderer) => {
				$$renderer.push(`All`);
			});
			$$renderer.option({ value: "permanent" }, ($$renderer) => {
				$$renderer.push(`Permanent`);
			});
			$$renderer.option({ value: "timed" }, ($$renderer) => {
				$$renderer.push(`Active at Snapshot`);
			});
			$$renderer.option({ value: "expired" }, ($$renderer) => {
				$$renderer.push(`Expired`);
			});
		});
		$$renderer.push(`</div> <div><label for="inf-from" class="block text-xs font-medium text-text-muted mb-1">From Date</label> <input id="inf-from" type="date"${attr("value", dateFrom)} class="input-field w-full"/></div> <div><label for="inf-to" class="block text-xs font-medium text-text-muted mb-1">To Date</label> <input id="inf-to" type="date"${attr("value", dateTo)} class="input-field w-full"/></div> <div><label for="inf-reason" class="block text-xs font-medium text-text-muted mb-1">Reason Contains</label> <input id="inf-reason" type="text"${attr("value", reason)} placeholder="e.g. minging" class="input-field w-full"/></div></div> <div class="flex flex-wrap items-center justify-between gap-3 pt-1"><div class="flex flex-wrap items-center gap-4 text-xs text-text-secondary"><label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox"${attr("checked", hideAc, true)} class="accent-brand"/> Hide Anti-Cheat</label> <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox"${attr("checked", hideVk, true)} class="accent-brand"/> Hide VoteKick</label> <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox"${attr("checked", includeRemoved, true)} class="accent-brand"/> Include Removed</label> <label class="inline-flex items-center gap-1.5 cursor-pointer"><input type="checkbox"${attr("checked", useCurrentAdminNames, true)} class="accent-brand"/> Use Final Admin Nicks</label></div> <div class="flex gap-2"><button type="button" class="btn btn-secondary text-xs">Reset</button> <button type="submit" class="btn btn-primary text-xs">Apply Filters</button></div></div></form> <div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>ID</th><th>Player</th><th>Type</th><th>Mode</th><th>Date</th><th>Unban</th><th>Admin</th><th>Reason</th></tr></thead><tbody>`);
		if (data.rows.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="8" class="py-10 text-center text-text-muted">No matching infractions found.</td></tr>`);
		else {
			$$renderer.push(`<!--[-1--><!--[-->`);
			const each_array_2 = ensure_array_like(data.rows);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let row = each_array_2[$$index_2];
				$$renderer.push(`<tr${attr_class(`cursor-pointer ${row.removed ? "opacity-55" : ""}`)}><td class="font-mono text-xs text-text-muted">#${escape_html(row.id)}</td><td>`);
				if (row.perpsteamid64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(row.perpsteamid64)}`)} class="font-medium hover:text-brand">${escape_html(row.perpnick || "Unknown")}</a>`);
				else $$renderer.push(`<!--[-1-->${escape_html(row.perpnick || "Unknown")}`);
				$$renderer.push(`<!--]--></td><td><span${attr_class(`badge ${row.type === "ban" ? "bg-danger/15 text-danger border-danger/30" : row.type === "kick" ? "bg-info/15 text-info border-info/30" : "bg-br/15 text-br border-br/30"}`)}>${escape_html(row.type)}</span></td><td><span class="badge bg-bg-elevated border-border-subtle">${escape_html(clusterBadge(row.cluster))}</span></td><td class="font-mono text-xs text-text-muted whitespace-nowrap">${escape_html(formatDateTime(row.date))}</td><td class="text-xs whitespace-nowrap">`);
				if (row.type !== "ban") $$renderer.push(`<!--[0-->—`);
				else if (row.is_permanent) $$renderer.push(`<!--[1--><span class="text-danger font-medium">Permanent</span>`);
				else $$renderer.push(`<!--[-1--><span class="text-text-muted">${escape_html(formatDate(row.unbanat))}</span>`);
				$$renderer.push(`<!--]--></td><td class="text-xs whitespace-nowrap">`);
				if (row.adminsteamid64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(row.adminsteamid64)}`)} class="hover:text-brand">${escape_html(row.adminnick)}</a>`);
				else $$renderer.push(`<!--[-1--><span class="text-text-muted">${escape_html(row.adminnick)}</span>`);
				$$renderer.push(`<!--]--></td><td class="text-xs text-text-secondary max-w-xs truncate"${attr("title", row.clean_reason)}>${escape_html(row.clean_reason)}</td></tr> `);
				if (expanded === row.id) {
					$$renderer.push(`<!--[0--><tr class="bg-bg-elevated/40"><td colspan="8" class="px-4 py-3 text-xs space-y-1"><div><strong>Full Reason:</strong> <span class="text-text-secondary">${escape_html(row.reason)}</span></div> <div class="flex flex-wrap gap-4 text-text-muted font-mono"><span>Perp: ${escape_html(row.perpsteamid)}</span> <span>Admin: ${escape_html(row.adminsteamid)}</span> `);
					if (row.threadid) $$renderer.push(`<!--[0--><span>Forum Thread #${escape_html(row.threadid)}</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (row.removed) $$renderer.push(`<!--[0--><span class="text-br">Marked removed</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div></td></tr>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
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