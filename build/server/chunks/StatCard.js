import { g as escape_html, i as derived, t as attr_class } from "./server2.js";
// src/lib/components/StatCard.svelte
function StatCard($$renderer, $$props) {
	let { label, value, sub, accent = "default" } = $$props;
	const accentClass = derived(() => accent === "brand" ? "text-brand" : accent === "br" ? "text-br" : accent === "danger" ? "text-danger" : accent === "info" ? "text-info" : "text-text-primary");
	$$renderer.push(`<div class="panel p-4 flex flex-col gap-1"><span class="text-xs font-medium uppercase tracking-wider text-text-muted">${escape_html(label)}</span> <span${attr_class(`text-2xl font-semibold tabular-nums leading-tight ${accentClass()}`)}>${escape_html(value)}</span> `);
	if (sub) $$renderer.push(`<!--[0--><span class="text-xs text-text-secondary">${escape_html(sub)}</span>`);
	else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--></div>`);
}
export { StatCard as t };

//# sourceMappingURL=StatCard.js.map