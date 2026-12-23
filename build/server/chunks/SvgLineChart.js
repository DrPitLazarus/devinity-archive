import { f as attr, g as escape_html, i as derived, o as ensure_array_like, u as stringify } from "./server2.js";
import { i as formatCompact, l as formatNumber } from "./format.js";
// src/lib/components/SvgLineChart.svelte
function SvgLineChart($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { points, color = "#94cc4b", height = 190, unit = "" } = $$props;
		const padLeft = 56;
		const padTop = 14;
		const padBottom = 28;
		const plotW = derived(() => 690);
		const plotH = derived(() => height - padTop - padBottom);
		const minVal = derived(() => points.length ? Math.min(...points.map((p) => p.value)) : 0);
		const maxVal = derived(() => points.length ? Math.max(...points.map((p) => p.value)) : 1);
		const yMin = derived(() => minVal() > 0 && minVal() / Math.max(1, maxVal()) > .65 ? Math.floor(minVal() * .95) : 0);
		const yRange = derived(() => Math.max(1, maxVal() - yMin()));
		function xPos(idx) {
			if (points.length <= 1) return padLeft + plotW() / 2;
			return padLeft + idx / (points.length - 1) * plotW();
		}
		function yPos(val) {
			return padTop + plotH() - (val - yMin()) / yRange() * plotH();
		}
		const linePath = derived(() => points.map((p, i) => `${i === 0 ? "M" : "L"}${xPos(i).toFixed(1)},${yPos(p.value).toFixed(1)}`).join(" "));
		const areaPath = derived(() => points.length ? `${linePath()} L${xPos(points.length - 1).toFixed(1)},${(padTop + plotH()).toFixed(1)} L${xPos(0).toFixed(1)},${(padTop + plotH()).toFixed(1)} Z` : "");
		const yTicks = derived(() => [
			0,
			.5,
			1
		].map((t) => ({
			val: yMin() + yRange() * t,
			y: padTop + plotH() * (1 - t)
		})));
		const hovered = derived(() => null);
		if (points.length < 2) $$renderer.push(`<!--[0--><p class="text-sm text-text-muted py-10 text-center">Not enough data points to plot trend.</p>`);
		else {
			$$renderer.push(`<!--[-1--><div class="relative">`);
			if (hovered()) $$renderer.push(`<!--[0--><div class="pointer-events-none absolute right-2 top-0 rounded-md border border-border-strong bg-bg-elevated/95 px-2.5 py-1 text-xs shadow-lg"><span class="text-text-muted">${escape_html(hovered().label)}:</span> <strong class="ml-1 font-mono tabular-nums text-text-primary">${escape_html(formatNumber(hovered().value))}${escape_html(unit)}</strong></div>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <svg${attr("viewBox", `0 0 760 ${stringify(height)}`)} class="w-full h-auto overflow-visible" role="img"><defs><linearGradient${attr("id", `grad-${stringify(color.replace("#", ""))}`)} x1="0" x2="0" y1="0" y2="1"><stop offset="0%"${attr("stop-color", color)} stop-opacity="0.28"></stop><stop offset="100%"${attr("stop-color", color)} stop-opacity="0.0"></stop></linearGradient></defs><!--[-->`);
			const each_array = ensure_array_like(yTicks());
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let tick = each_array[$$index];
				$$renderer.push(`<line${attr("x1", padLeft)}${attr("x2", 746)}${attr("y1", tick.y)}${attr("y2", tick.y)} stroke="#2c332e" stroke-dasharray="3 3"></line><text${attr("x", 48)}${attr("y", tick.y + 4)} text-anchor="end" class="fill-text-muted text-[11px] font-mono">${escape_html(formatCompact(tick.val))}</text>`);
			}
			$$renderer.push(`<!--]--><path${attr("d", areaPath())}${attr("fill", `url(#grad-${stringify(color.replace("#", ""))})`)}></path><path${attr("d", linePath())} fill="none"${attr("stroke", color)} stroke-width="2" stroke-linejoin="round" stroke-linecap="round"></path>`);
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--><text${attr("x", padLeft)}${attr("y", height - 6)} text-anchor="start" class="fill-text-muted text-[11px] font-mono">${escape_html(points[0].label)}</text><text${attr("x", padLeft + plotW() / 2)}${attr("y", height - 6)} text-anchor="middle" class="fill-text-muted text-[11px] font-mono">${escape_html(points[Math.floor(points.length / 2)].label)}</text><text${attr("x", 746)}${attr("y", height - 6)} text-anchor="end" class="fill-text-muted text-[11px] font-mono">${escape_html(points[points.length - 1].label)}</text></svg></div>`);
		}
		$$renderer.push(`<!--]-->`);
	});
}
export { SvgLineChart as t };

//# sourceMappingURL=SvgLineChart.js.map