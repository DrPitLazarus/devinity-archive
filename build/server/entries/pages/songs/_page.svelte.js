import { f as attr, g as escape_html, i as derived, o as ensure_array_like, p as clsx, s as head, t as attr_class, u as stringify } from "../../../chunks/server2.js";
import { t as Eighth_notes } from "../../../chunks/eighth-notes.js";
import { t as External_link } from "../../../chunks/external-link.js";
import { a as decodePhaseMask } from "../../../chunks/constants.js";
import { c as formatDuration, o as formatDate } from "../../../chunks/format.js";
// src/routes/songs/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let search = "";
		let showRemoved = false;
		const activeList = derived(() => data.normalSongs.filter((s) => {
			if (s.removed) return false;
			const q = search.trim().toLowerCase();
			if (q && !s.title.toLowerCase().includes(q) && !(s.uploader_nick ?? "").toLowerCase().includes(q) && !s.uploader.toLowerCase().includes(q)) return false;
			return true;
		}));
		derived(() => data.requests.filter((r) => {
			const q = search.trim().toLowerCase();
			if (q && !r.songtitle.toLowerCase().includes(q) && !r.xf_name.toLowerCase().includes(q)) return false;
			return true;
		}));
		head("14p7rtl", $$renderer, ($$renderer) => {
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>Songs — Devinity Archive</title>`);
			});
		});
		$$renderer.push(`<div class="space-y-6"><div><h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">`);
		Eighth_notes($$renderer, { class: "h-6 w-6 text-purple" });
		$$renderer.push(`<!----> Songs &amp; Requests Archive</h1> <p class="text-sm text-text-secondary mt-1">Normal and Summer Flood playlists plus the 2016–2017 <code class="font-mono text-xs">songRequests</code> archive and moderation log.</p></div> <div class="panel p-4 flex flex-wrap items-center justify-between gap-3"><div class="flex flex-wrap gap-1.5"><button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-primary`)}>Normal (${escape_html(data.normalSongs.length)})</button> <button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-secondary`)}>Summer (${escape_html(data.summerSongs.length)})</button> <button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-secondary`)}>2016–17 Requests (${escape_html(data.requests.length)})</button> <button type="button"${attr_class(`btn text-xs py-1.5 px-3 btn-secondary`)}>Mod Log (${escape_html(data.modLogs.length)})</button></div> <div class="flex flex-wrap items-center gap-3">`);
		$$renderer.push(`<!--[0--><input type="search"${attr("value", search)} placeholder="Search title or uploader..." class="input-field w-56 text-xs"/>`);
		$$renderer.push(`<!--]--> `);
		$$renderer.push(`<!--[0--><label class="inline-flex items-center gap-1.5 text-xs text-text-secondary cursor-pointer"><input type="checkbox"${attr("checked", showRemoved, true)} class="accent-brand"/> Show Removed</label>`);
		$$renderer.push(`<!--]--></div></div> `);
		{
			$$renderer.push(`<!--[0--><div class="panel overflow-hidden"><div class="overflow-x-auto"><table class="data-table"><thead><tr><th>Title</th><th class="text-right">Length</th><th>Phases</th><th>Added</th><th>Uploader</th></tr></thead><tbody><!--[-->`);
			const each_array = ensure_array_like(activeList());
			for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
				let s = each_array[$$index_1];
				$$renderer.push(`<tr${attr_class(clsx(s.removed ? "opacity-50" : ""))}><td><a${attr("href", `https://www.youtube.com/watch?v=${stringify(encodeURIComponent(s.urlid))}`)} target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-medium hover:text-brand"><span>${escape_html(s.title)}</span> `);
				External_link($$renderer, { class: "h-3 w-3 opacity-50 shrink-0" });
				$$renderer.push(`<!----></a> `);
				if (s.removed) $$renderer.push(`<!--[0--><span class="ml-1.5 badge bg-zinc-800 text-zinc-400 text-[10px]">Removed</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></td><td class="text-right font-mono text-xs tabular-nums text-text-secondary">${escape_html(formatDuration(s.length))}</td><td><div class="flex flex-wrap gap-1"><!--[-->`);
				const each_array_1 = ensure_array_like(decodePhaseMask(s.autoplay_phases));
				for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
					let ph = each_array_1[$$index];
					$$renderer.push(`<span class="badge bg-bg-elevated border-border-subtle text-[10px]">${escape_html(ph)}</span>`);
				}
				$$renderer.push(`<!--]--></div></td><td class="font-mono text-xs text-text-muted whitespace-nowrap">${escape_html(formatDate(s.added))}</td><td class="text-xs whitespace-nowrap">`);
				if (s.uploader_steam64) $$renderer.push(`<!--[0--><a${attr("href", `/players/${stringify(s.uploader_steam64)}`)} class="hover:text-brand">${escape_html(s.uploader_nick || s.uploader)}</a>`);
				else $$renderer.push(`<!--[-1--><span class="text-text-muted">${escape_html(s.uploader)}</span>`);
				$$renderer.push(`<!--]--></td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></div>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map