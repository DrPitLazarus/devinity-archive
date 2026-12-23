const numberFmt = new Intl.NumberFormat('en-US');
const compactFmt = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export function formatNumber(n: number | bigint | string | null | undefined): string {
	if (n == null || n === '') return '0';
	const num = typeof n === 'bigint' ? Number(n) : typeof n === 'string' ? Number(n) : n;
	if (!Number.isFinite(num)) return '0';
	return numberFmt.format(num);
}

export function formatCompact(n: number | string | null | undefined): string {
	if (n == null || n === '') return '0';
	const num = typeof n === 'string' ? Number(n) : n;
	if (!Number.isFinite(num)) return '0';
	return compactFmt.format(num);
}

export function formatCurrency(n: number | string | null | undefined): string {
	const num = Number(n ?? 0);
	if (!Number.isFinite(num)) return '$0';
	return `$${numberFmt.format(Math.max(0, Math.round(num)))}`;
}

export function formatPlaytime(seconds: number | string | null | undefined): string {
	const total = Math.max(0, Math.floor(Number(seconds ?? 0)));
	const days = Math.floor(total / 86400);
	const hours = Math.floor((total % 86400) / 3600);
	const minutes = Math.floor((total % 3600) / 60);
	if (days > 0) return `${numberFmt.format(days)}d ${hours}h ${minutes}m`;
	if (hours > 0) return `${hours}h ${minutes}m`;
	return `${minutes}m`;
}

export function formatDuration(seconds: number | string | null | undefined): string {
	const total = Math.max(0, Math.floor(Number(seconds ?? 0)));
	const m = Math.floor(total / 60);
	const s = total % 60;
	return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export function formatDateTime(value: string | Date | null | undefined): string {
	if (!value) return '—';
	const d = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(d.getTime())) return String(value);
	return d.toISOString().slice(0, 16).replace('T', ' ');
}

export function formatDate(value: string | Date | null | undefined): string {
	if (!value) return '—';
	const d = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
	return d.toISOString().slice(0, 10);
}

export function formatBrItemName(slug: string): string {
	if (!slug) return 'Unknown Item';
	const parts = slug.split('_');
	if (parts.length === 1) return slug.charAt(0).toUpperCase() + slug.slice(1);
	const weapon = parts[1].toUpperCase();
	const skin = parts
		.slice(2)
		.map((p) => p.charAt(0).toUpperCase() + p.slice(1))
		.join(' ');
	return skin ? `${weapon} (${skin})` : weapon;
}

export function countryCodeToName(code: string | null | undefined): string {
	if (!code) return 'Unknown';
	const upper = code.trim().toUpperCase();
	if (!/^[A-Z]{2}$/.test(upper)) return upper;
	try {
		const dn = new Intl.DisplayNames(['en'], { type: 'region' });
		return dn.of(upper) || upper;
	} catch {
		return upper;
	}
}

export function countryCodeToFlag(code: string | null | undefined): string {
	if (!code) return '';
	const upper = code.trim().toUpperCase();
	if (!/^[A-Z]{2}$/.test(upper)) return '';
	return String.fromCodePoint(...[...upper].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export function safeExternalUrl(url: string | null | undefined): string | null {
	if (!url) return null;
	try {
		const parsed = new URL(url);
		if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
		return null;
	} catch {
		return null;
	}
}
