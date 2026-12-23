import { f as attr, g as escape_html, i as derived, o as ensure_array_like, s as head } from "../../../chunks/server2.js";
import { t as Archive } from "../../../chunks/archive.js";
import { t as External_link } from "../../../chunks/external-link.js";
import { l as formatNumber, s as formatDateTime } from "../../../chunks/format.js";
import { i as SNAPSHOT_DATE_LABEL, t as DPL_SNAPSHOT_DATE_LABEL } from "../../../chunks/constants.js";
// src/routes/archive/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const tableRows = derived(() => data.meta?.tableCounts ? Object.entries(data.meta.tableCounts).sort((a, b) => b[1] - a[1]) : []);
		head("1d6nxft", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Archive Provenance — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-8"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Archive($$renderer, { class: "h-6 w-6 text-brand" });
		$$renderer.push(`<!----> Archive Provenance</h1> <p class="text-sm text-text-secondary mt-1">Read-only historical snapshot of Devinity's databases exported ${escape_html(SNAPSHOT_DATE_LABEL)} (with <code class="font-mono text-xs">dpl</code> snapshots through ${escape_html(DPL_SNAPSHOT_DATE_LABEL)}).</p></div> <section class="panel p-5 space-y-3 text-sm text-text-secondary"><h2 class="text-base font-semibold text-text-primary">Notes &amp; Limitations</h2> <ul class="list-disc pl-5 space-y-1.5 text-xs leading-relaxed"><li><strong>Frozen data:</strong> No live game servers are polled. Active sessions at export time are 0, and ban durations reflect snapshot status.</li> <li><strong>Missing file:</strong> <code class="font-mono">battleroyale/config_weapons.sql</code> was not in the export; Battle Royale weapons use placeholder IDs (<code class="font-mono">Weapon #1–#29</code>).</li> <li><strong>Cleaned quirks:</strong> 515 MySQL zero dates converted to <code class="font-mono">NULL</code>, whitespace/CR trimmed from SteamIDs, <code class="font-mono">1969/1970</code> permanent ban sentinels normalized, and rank <code class="font-mono">10 (Founder)</code> restored.</li> <li><strong>Steam API:</strong> Optional via <code class="font-mono">STEAM_API_KEY</code> env var with bounded in-memory caching; legacy hardcoded keys were excluded.</li></ul></section> `);
		if (tableRows().length > 0) {
			$$renderer.push(`<!--[0--><section class="panel overflow-hidden"><div class="px-4 py-3 border-b border-border-subtle flex flex-wrap items-center justify-between gap-2"><h2 class="font-semibold text-sm">Imported Tables (${escape_html(tableRows().length)})</h2> `);
			if (data.meta) $$renderer.push(`<!--[0--><span class="text-xs font-mono text-text-muted">Imported ${escape_html(formatDateTime(data.meta.importedAt))}</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <table class="data-table"><thead><tr><th>Table</th><th class="text-right">Rows</th></tr></thead><tbody><!--[-->`);
			const each_array = ensure_array_like(tableRows());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let [tbl, count] = each_array[$$index];
				$$renderer.push(`<tr><td class="font-mono text-xs">${escape_html(tbl)}</td><td class="text-right font-mono tabular-nums text-brand">${escape_html(formatNumber(count))}</td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <section class="space-y-3"><div><h2 class="text-lg font-semibold">Original Loadscreen Background Credits</h2> <p class="text-xs text-text-muted">Preserved from <code class="font-mono">Old/php/old loadscreens/fm/loadscreen/backgrounds.txt</code>. Original <code class="font-mono">devinity.org</code> image mirrors are likely offline; Steam/external links are kept as archival references.</p></div> <div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Title</th><th>Author</th><th>Date</th><th>Reference</th></tr></thead><tbody><!--[-->`);
		const each_array_1 = ensure_array_like(data.loadscreens);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let bg = each_array_1[$$index_1];
			$$renderer.push(`<tr><td class="font-medium">${escape_html(bg.title)}</td><td class="text-text-secondary">${escape_html(bg.author)}</td><td class="font-mono text-xs text-text-muted">${escape_html(bg.date)}</td><td><a${attr("href", bg.sourceUrl)} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs text-brand hover:underline">Source `);
			External_link($$renderer, { class: "h-3 w-3" });
			$$renderer.push(`<!----></a></td></tr>`);
		}
		$$renderer.push(`<!--]--></tbody></table></div></div></section></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map