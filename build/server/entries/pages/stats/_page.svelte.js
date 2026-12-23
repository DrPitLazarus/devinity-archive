import { g as escape_html, i as derived, o as ensure_array_like, s as head, t as attr_class, u as stringify } from "../../../chunks/server2.js";
import { t as Chart_column } from "../../../chunks/chart-column.js";
import { t as StatCard } from "../../../chunks/StatCard.js";
import { t as SvgBarChart } from "../../../chunks/SvgBarChart.js";
import { t as SvgLineChart } from "../../../chunks/SvgLineChart.js";
import { o as formatEventName } from "../../../chunks/constants.js";
import { a as formatCurrency, i as formatCompact, l as formatNumber, u as formatPlaytime } from "../../../chunks/format.js";
// src/routes/stats/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let trendMetric = "playersLifetime";
		const trendOptions = [
			{
				key: "playersLifetime",
				label: "Lifetime Players",
				color: "#94cc4b"
			},
			{
				key: "playersMonth",
				label: "Monthly Active",
				color: "#38bdf8"
			},
			{
				key: "totalRounds",
				label: "Total Rounds",
				color: "#a78bfa"
			},
			{
				key: "playtimeDays",
				label: "Total Days Played",
				color: "#f59e0b"
			},
			{
				key: "totalCash",
				label: "Total Economy Cash",
				color: "#94cc4b"
			},
			{
				key: "totalDamage",
				label: "Total Damage",
				color: "#ef4444"
			}
		];
		const activeTrend = derived(() => trendOptions.find((t) => t.key === trendMetric) ?? trendOptions[0]);
		const trendPoints = derived(() => data.snapshotSeries.map((s) => ({
			label: s.month,
			value: Number(s[trendMetric] ?? 0)
		})));
		head("16pwk6k", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Server Stats — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-8"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Chart_column($$renderer, { class: "h-6 w-6 text-brand" });
		$$renderer.push(`<!----> Server Statistics</h1> <p class="text-sm text-text-secondary mt-1">Pre-computed snapshot totals from the Oct 2024 export plus 7.4 years of historical <code class="font-mono text-xs">dpl.serverstats</code> trends.</p></div> `);
		if (!data.overview) $$renderer.push(`<!--[0--><p class="panel p-8 text-center text-text-muted">No server statistics available yet. Import the database first.</p>`);
		else {
			$$renderer.push(`<!--[-1--><section class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">`);
			StatCard($$renderer, {
				label: "Flood Players",
				value: formatNumber(data.overview.totalPlayers),
				sub: `${stringify(formatNumber(data.overview.playersLast30d))} in final 30d`,
				accent: "brand"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Total Playtime",
				value: formatPlaytime(data.overview.totalPlaytimeSec).split(" ")[0],
				sub: `${stringify(formatNumber(data.overview.totalSessions))} sessions`
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Total Cash",
				value: formatCompact(data.overview.totalCash),
				sub: `Avg ${stringify(formatCurrency(data.overview.avgCash))}`,
				accent: "brand"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Total Tokens",
				value: formatCompact(data.overview.totalTokens),
				accent: "info"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Damage Dealt",
				value: formatCompact(data.overview.totalDamage),
				accent: "br"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Props Destroyed",
				value: formatCompact(data.overview.totalDestroyed)
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Props Spawned",
				value: formatCompact(data.overview.totalPropsUsed),
				sub: "Since May 2019"
			});
			$$renderer.push(`<!----> `);
			StatCard($$renderer, {
				label: "Shots Fired",
				value: formatCompact(data.overview.totalShotsFired),
				sub: `Avg ${stringify(data.overview.avgAchievements)} ach/player`
			});
			$$renderer.push(`<!----></section> `);
			if (data.snapshotSeries.length > 1) {
				$$renderer.push(`<!--[0--><section class="panel p-5 space-y-4"><div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><h2 class="font-semibold">Historical Snapshot Trend (2017–2024)</h2> <p class="text-xs text-text-muted">Downsampled monthly from ${escape_html(formatNumber(data.overview.serverStatsSnapshots))} archived snapshots.</p></div> <div class="flex flex-wrap gap-1.5"><!--[-->`);
				const each_array = ensure_array_like(trendOptions);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let opt = each_array[$$index];
					$$renderer.push(`<button type="button"${attr_class(`btn text-xs py-1 px-2.5 ${trendMetric === opt.key ? "btn-primary" : "btn-secondary"}`)}>${escape_html(opt.label)}</button>`);
				}
				$$renderer.push(`<!--]--></div></div> `);
				SvgLineChart($$renderer, {
					points: trendPoints(),
					color: activeTrend().color,
					height: 240
				});
				$$renderer.push(`<!----></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.monthlyActivity.length > 1) {
				$$renderer.push(`<!--[0--><section class="panel p-5 space-y-3"><div><h2 class="font-semibold">Monthly Sessions (2016–2024)</h2> <p class="text-xs text-text-muted">Derived from 2.29M rows in <code class="font-mono">flood.playeractivity</code> across Flood &amp; BR servers.</p></div> `);
				SvgLineChart($$renderer, {
					points: data.monthlyActivity.map((m) => ({
						label: m.month,
						value: m.sessions
					})),
					color: "#38bdf8",
					height: 220
				});
				$$renderer.push(`<!----></section>`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <section class="grid grid-cols-1 lg:grid-cols-2 gap-5"><div class="panel p-5 space-y-3"><h2 class="font-semibold">Rounds by Server</h2> `);
			SvgBarChart($$renderer, {
				items: data.roundServers,
				color: "#38bdf8"
			});
			$$renderer.push(`<!----></div> <div class="panel p-5 space-y-3"><h2 class="font-semibold">Round Fight Duration</h2> <p class="text-xs text-text-muted">Average: ${escape_html(data.overview.avgRoundDuration)}s (excluding TEST server).</p> `);
			SvgBarChart($$renderer, {
				items: data.roundDurations,
				color: "#94cc4b",
				horizontal: false
			});
			$$renderer.push(`<!----></div> <div class="panel p-5 space-y-3"><h2 class="font-semibold">Rounds by Event Type (14 Events)</h2> `);
			SvgBarChart($$renderer, {
				items: data.roundEvents.map((e) => ({
					label: formatEventName(e.label),
					value: e.value
				})),
				color: "#a78bfa"
			});
			$$renderer.push(`<!----></div> <div class="panel p-5 space-y-5"><div class="space-y-3"><h2 class="font-semibold">Player Cash Distribution</h2> `);
			SvgBarChart($$renderer, {
				items: data.cashDistribution,
				color: "#94cc4b",
				compactValues: true
			});
			$$renderer.push(`<!----></div> <div class="space-y-3 pt-2 border-t border-border-subtle"><h2 class="font-semibold">Flood Achievements Distribution</h2> `);
			SvgBarChart($$renderer, {
				items: data.achievementDistribution,
				color: "#f59e0b",
				compactValues: true
			});
			$$renderer.push(`<!----></div></div></section>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map