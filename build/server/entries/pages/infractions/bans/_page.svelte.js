import { f as attr, g as escape_html, i as derived, o as ensure_array_like, u as stringify } from "../../../../chunks/server2.js";
import { n as goto } from "../../../../chunks/navigation.js";
import { t as Pagination } from "../../../../chunks/Pagination.js";
import { l as formatNumber, o as formatDate, s as formatDateTime } from "../../../../chunks/format.js";
import { t as parseAdminLabel } from "../../../../chunks/steamId.js";
// src/routes/infractions/bans/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let q = "";
		let unban = "all";
		let hideAc = false;
		let expanded = null;
		function apply(e) {
			e?.preventDefault();
			const sp = new URLSearchParams();
			q.trim();
			goto(`/infractions/bans${sp.toString() ? `?${sp.toString()}` : ""}`);
		}
		$$renderer.push(`<div class="space-y-4"><form class="panel p-4 flex flex-wrap items-end gap-3"><div class="flex-1 min-w-52"><label for="ban-q" class="block text-xs font-medium text-text-muted mb-1">Search Player / SteamID / Reason</label> <input id="ban-q" type="search"${attr("value", q)} placeholder="Search bans..." class="input-field w-full"/></div> <div><label for="ban-unban" class="block text-xs font-medium text-text-muted mb-1">Duration</label> `);
		$$renderer.select({
			id: "ban-unban",
			value: unban,
			onchange: () => apply(),
			class: "input-field"
		}, ($$renderer) => {
			$$renderer.option({ value: "all" }, ($$renderer) => {
				$$renderer.push(`All`);
			});
			$$renderer.option({ value: "permanent" }, ($$renderer) => {
				$$renderer.push(`Permanent`);
			});
			$$renderer.option({ value: "timed" }, ($$renderer) => {
				$$renderer.push(`Timed`);
			});
		});
		$$renderer.push(`</div> <label class="inline-flex items-center gap-2 text-xs text-text-secondary pb-2 cursor-pointer"><input type="checkbox"${attr("checked", hideAc, true)} class="accent-brand"/> Hide Anti-Cheat</label> <button type="submit" class="btn btn-primary">Filter</button></form> <p class="text-xs text-text-muted">${escape_html(formatNumber(data.total))} ban record(s) in the snapshot \`bans\` table.</p> <div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Player</th><th>Status</th><th>Banned On</th><th>Admin</th><th>Reason</th></tr></thead><tbody>`);
		if (data.rows.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="5" class="py-10 text-center text-text-muted">No matching bans.</td></tr>`);
		else {
			$$renderer.push(`<!--[-1--><!--[-->`);
			const each_array = ensure_array_like(data.rows);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let b = each_array[$$index];
				const admin = derived(() => parseAdminLabel(b.clean_admin));
				$$renderer.push(`<tr class="cursor-pointer"><td>`);
				if (b.steamid64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(b.steamid64)}`)} class="font-medium hover:text-brand">${escape_html(b.name || "Unknown")}</a>`);
				else $$renderer.push(`<!--[-1--><span class="font-medium">${escape_html(b.name || "Unknown")}</span>`);
				$$renderer.push(`<!--]--> <div class="font-mono text-[11px] text-text-muted">${escape_html(b.steamid)}</div></td><td>`);
				if (b.is_permanent) $$renderer.push(`<!--[0--><span class="badge bg-danger/15 text-danger border-danger/30">Permanent</span>`);
				else $$renderer.push(`<!--[-1--><span class="badge bg-br/15 text-br border-br/30">Until ${escape_html(formatDate(b.unban_at))}</span>`);
				$$renderer.push(`<!--]--></td><td class="font-mono text-xs text-text-muted whitespace-nowrap">${escape_html(formatDateTime(b.banned_at))}</td><td class="text-xs whitespace-nowrap">`);
				if (admin().steamId64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(admin().steamId64)}`)} class="hover:text-brand">${escape_html(admin().name)}</a>`);
				else $$renderer.push(`<!--[-1--><span class="text-text-secondary">${escape_html(admin().name)}</span>`);
				$$renderer.push(`<!--]--></td><td class="text-xs text-text-secondary max-w-xs truncate"${attr("title", b.clean_reason)}>${escape_html(b.clean_reason)}</td></tr> `);
				if (expanded === b.steamid) {
					$$renderer.push(`<!--[0--><tr class="bg-bg-elevated/40"><td colspan="5" class="px-4 py-3 text-xs space-y-1"><div><strong class="text-text-primary">Full Reason:</strong> <span class="text-text-secondary">${escape_html(b.reason)}</span></div> `);
					if (b.infraction_id) $$renderer.push(`<!--[0--><div class="text-text-muted">Infraction ID: <span class="font-mono">#${escape_html(b.infraction_id)}</span></div>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--> `);
					if (b.modified_admin) $$renderer.push(`<!--[0--><div class="text-text-muted">Modified by <span class="font-mono">${escape_html(b.modified_admin)}</span></div>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></td></tr>`);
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