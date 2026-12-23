import { f as attr, g as escape_html, o as ensure_array_like, s as head, u as stringify } from "../../../chunks/server2.js";
import { t as Shield_check } from "../../../chunks/shield-check.js";
import { t as SteamAvatar } from "../../../chunks/SteamAvatar.js";
import { t as RankBadge } from "../../../chunks/RankBadge.js";
import { l as formatNumber, o as formatDate, t as countryCodeToFlag } from "../../../chunks/format.js";
// src/routes/staff/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		head("1ylw0ql", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Staff — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-8"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Shield_check($$renderer, { class: "h-6 w-6 text-info" });
		$$renderer.push(`<!----> Staff &amp; Moderation History</h1> <p class="text-sm text-text-secondary mt-1">Final snapshot staff plus former staff derived from infraction logs and historical round ranks.</p></div> <section class="space-y-3"><h2 class="text-lg font-semibold">Final Snapshot Staff (${escape_html(data.snapshotStaff.length)})</h2> `);
		if (data.snapshotStaff.length === 0) $$renderer.push(`<!--[0--><p class="panel p-6 text-sm text-text-muted">No staff records found in the snapshot.</p>`);
		else {
			$$renderer.push(`<!--[-1--><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><!--[-->`);
			const each_array = ensure_array_like(data.snapshotStaff);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let s = each_array[$$index];
				$$renderer.push(`<a${attr("href", s.steamid64 ? `/players/${s.steamid64}` : "#")} class="panel p-4 flex items-center gap-3.5 transition-colors hover:border-border-strong hover:bg-bg-elevated/70">`);
				SteamAvatar($$renderer, {
					src: s.steamid64 ? data.avatars[s.steamid64] : null,
					alt: s.nick,
					size: "md"
				});
				$$renderer.push(`<!----> <div class="min-w-0 flex-1 space-y-1"><div class="flex items-center gap-1.5 min-w-0">`);
				if (s.nationality) $$renderer.push(`<!--[0--><span>${escape_html(countryCodeToFlag(s.nationality))}</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--> <span class="font-semibold truncate">${escape_html(s.nick)}</span></div> <div class="flex items-center gap-2">`);
				RankBadge($$renderer, {
					rank: s.current_viprank,
					short: true
				});
				$$renderer.push(`<!----> <span class="text-[11px] font-mono text-text-muted">${escape_html(formatNumber(s.infraction_count))} actions</span></div></div></a>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></section> <section class="space-y-3"><h2 class="text-lg font-semibold">Historical Staff (${escape_html(data.historicalStaff.length)})</h2> <div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Staff Member</th><th>Peak Recorded Rank</th><th class="text-right">Infractions Issued</th><th class="text-right">First Seen</th><th class="text-right">Last Seen</th></tr></thead><tbody>`);
		if (data.historicalStaff.length === 0) $$renderer.push(`<!--[0--><tr><td colspan="5" class="py-10 text-center text-text-muted">No historical staff records.</td></tr>`);
		else {
			$$renderer.push(`<!--[-1--><!--[-->`);
			const each_array_1 = ensure_array_like(data.historicalStaff);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let s = each_array_1[$$index_1];
				$$renderer.push(`<tr><td><div class="flex items-center gap-2.5">`);
				SteamAvatar($$renderer, {
					src: s.steamid64 ? data.avatars[s.steamid64] : null,
					alt: s.nick,
					size: "sm"
				});
				$$renderer.push(`<!----> <div class="min-w-0">`);
				if (s.steamid64) {
					$$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(s.steamid64)}`)} class="font-medium hover:text-brand">`);
					if (s.nationality) $$renderer.push(`<!--[0--><span class="mr-1">${escape_html(countryCodeToFlag(s.nationality))}</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->${escape_html(s.nick)}</a>`);
				} else $$renderer.push(`<!--[-1--><span>${escape_html(s.nick)}</span>`);
				$$renderer.push(`<!--]--> <div class="font-mono text-[11px] text-text-muted">${escape_html(s.steamid)}</div></div></div></td><td>`);
				if (s.peak_viprank >= 5) {
					$$renderer.push("<!--[0-->");
					RankBadge($$renderer, { rank: s.peak_viprank });
				} else $$renderer.push(`<!--[-1--><span class="text-xs text-text-muted">Former Staff (infraction log)</span>`);
				$$renderer.push(`<!--]--></td><td class="text-right font-mono tabular-nums">${escape_html(formatNumber(s.infraction_count))}</td><td class="text-right font-mono text-xs text-text-muted">${escape_html(formatDate(s.first_seen))}</td><td class="text-right font-mono text-xs text-text-muted">${escape_html(formatDate(s.last_seen))}</td></tr>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--></tbody></table></div></div></section></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map