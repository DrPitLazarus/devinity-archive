import { g as escape_html, i as derived, o as ensure_array_like, u as stringify } from "../../../../../chunks/server2.js";
import { t as StatCard } from "../../../../../chunks/StatCard.js";
import { t as SvgBarChart } from "../../../../../chunks/SvgBarChart.js";
import { t as Pagination } from "../../../../../chunks/Pagination.js";
import { c as formatDuration, l as formatNumber, o as formatDate, s as formatDateTime, u as formatPlaytime } from "../../../../../chunks/format.js";
// src/routes/players/[steamId64]/activity/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const avgSessionSec = derived(() => Number(data.totals.total_sessions) > 0 ? Math.round(Number(data.totals.total_seconds) / Number(data.totals.total_sessions)) : 0);
		$$renderer.push(`<div class="space-y-5"><div class="grid grid-cols-2 sm:grid-cols-4 gap-3">`);
		StatCard($$renderer, {
			label: "Total Sessions",
			value: formatNumber(data.totals.total_sessions),
			accent: "brand"
		});
		$$renderer.push(`<!----> `);
		StatCard($$renderer, {
			label: "Logged Time",
			value: formatPlaytime(data.totals.total_seconds)
		});
		$$renderer.push(`<!----> `);
		StatCard($$renderer, {
			label: "Avg Session",
			value: formatDuration(avgSessionSec())
		});
		$$renderer.push(`<!----> `);
		StatCard($$renderer, {
			label: "Active Span",
			value: formatDate(data.totals.first_seen),
			sub: `to ${stringify(formatDate(data.totals.last_seen))}`
		});
		$$renderer.push(`<!----></div> `);
		if (data.byServer.length > 0) {
			$$renderer.push(`<!--[0--><div class="panel p-5 space-y-3"><h3 class="text-sm font-semibold">Hours by Server</h3> `);
			SvgBarChart($$renderer, {
				items: data.byServer.map((s) => ({
					label: s.server,
					value: Math.round(Number(s.total_seconds) / 3600)
				})),
				color: "#38bdf8"
			});
			$$renderer.push(`<!----></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="panel overflow-hidden"><table class="data-table"><thead><tr><th>Server</th><th>Connected</th><th>Disconnected</th><th class="text-right">Duration</th><th class="text-right">End Reason</th></tr></thead><tbody>`);
		if (data.sessions.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="5" class="py-10 text-center text-text-muted">No session logs recorded (logs began Mar 2016).</td></tr>`);
		else {
			$$renderer.push(`<!--[-1--><!--[-->`);
			const each_array = ensure_array_like(data.sessions);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let s = each_array[$$index];
				$$renderer.push(`<tr><td><span class="badge bg-bg-elevated border-border-subtle">${escape_html(s.server)}</span></td><td class="font-mono text-xs text-text-secondary">${escape_html(formatDateTime(s.start_time))}</td><td class="font-mono text-xs text-text-muted">${escape_html(formatDateTime(s.end_time))}</td><td class="text-right font-mono tabular-nums">${escape_html(formatPlaytime(s.duration_sec))}</td><td class="text-right font-mono text-xs text-text-muted">#${escape_html(s.endreason)}</td></tr>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></tbody></table></div> `);
		Pagination($$renderer, {
			currentPage: data.page,
			hasNext: data.hasNext
		});
		$$renderer.push(`<!----></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map