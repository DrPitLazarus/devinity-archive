import { f as attr, i as derived, t as attr_class, u as stringify } from "./server2.js";
// src/lib/components/SteamAvatar.svelte
function SteamAvatar($$renderer, $$props) {
	let { src, alt, size = "md", class: className = "" } = $$props;
	const effectiveSrc = derived(() => src ? src : "/archive/unknown.png");
	const sizeClass = derived(() => size === "sm" ? "h-9 w-9 rounded-lg" : size === "lg" ? "h-24 w-24 rounded-2xl" : "h-12 w-12 rounded-xl");
	$$renderer.push(`<img${attr("src", effectiveSrc())}${attr("alt", alt)} loading="lazy"${attr_class(`${sizeClass()} object-cover bg-bg-elevated border border-border-subtle shrink-0 ${stringify(className)}`)} onerror="this.__e=event"/>`);
}
export { SteamAvatar as t };

//# sourceMappingURL=SteamAvatar.js.map