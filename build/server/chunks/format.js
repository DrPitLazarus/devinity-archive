// src/lib/utils/format.ts
var numberFmt = new Intl.NumberFormat("en-US");
var compactFmt = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1
});
function formatNumber(n) {
	if (n == null || n === "") return "0";
	const num = typeof n === "bigint" ? Number(n) : typeof n === "string" ? Number(n) : n;
	if (!Number.isFinite(num)) return "0";
	return numberFmt.format(num);
}
function formatCompact(n) {
	if (n == null || n === "") return "0";
	const num = typeof n === "string" ? Number(n) : n;
	if (!Number.isFinite(num)) return "0";
	return compactFmt.format(num);
}
function formatCurrency(n) {
	const num = Number(n ?? 0);
	if (!Number.isFinite(num)) return "$0";
	return `$${numberFmt.format(Math.max(0, Math.round(num)))}`;
}
function formatPlaytime(seconds) {
	const total = Math.max(0, Math.floor(Number(seconds ?? 0)));
	const days = Math.floor(total / 86400);
	const hours = Math.floor(total % 86400 / 3600);
	const minutes = Math.floor(total % 3600 / 60);
	if (days > 0) return `${numberFmt.format(days)}d ${hours}h ${minutes}m`;
	if (hours > 0) return `${hours}h ${minutes}m`;
	return `${minutes}m`;
}
function formatDuration(seconds) {
	const total = Math.max(0, Math.floor(Number(seconds ?? 0)));
	return `${Math.floor(total / 60)}m ${(total % 60).toString().padStart(2, "0")}s`;
}
function formatDateTime(value) {
	if (!value) return "—";
	const d = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(d.getTime())) return String(value);
	return d.toISOString().slice(0, 16).replace("T", " ");
}
function formatDate(value) {
	if (!value) return "—";
	const d = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
	return d.toISOString().slice(0, 10);
}
function formatBrItemName(slug) {
	if (!slug) return "Unknown Item";
	const parts = slug.split("_");
	if (parts.length === 1) return slug.charAt(0).toUpperCase() + slug.slice(1);
	const weapon = parts[1].toUpperCase();
	const skin = parts.slice(2).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
	return skin ? `${weapon} (${skin})` : weapon;
}
function countryCodeToName(code) {
	if (!code) return "Unknown";
	const upper = code.trim().toUpperCase();
	if (!/^[A-Z]{2}$/.test(upper)) return upper;
	try {
		return new Intl.DisplayNames(["en"], { type: "region" }).of(upper) || upper;
	} catch {
		return upper;
	}
}
function countryCodeToFlag(code) {
	if (!code) return "";
	const upper = code.trim().toUpperCase();
	if (!/^[A-Z]{2}$/.test(upper)) return "";
	return String.fromCodePoint(...[...upper].map((c) => 127462 + c.charCodeAt(0) - 65));
}
export { formatCurrency as a, formatDuration as c, formatCompact as i, formatNumber as l, countryCodeToName as n, formatDate as o, formatBrItemName as r, formatDateTime as s, countryCodeToFlag as t, formatPlaytime as u };

//# sourceMappingURL=format.js.map