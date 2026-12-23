const STEAM_ID64_BASE = 76561197960265728n;
const STEAM_ID32_RE = /^STEAM_[0-5]:([01]):(\d+)$/;
const STEAM_ID64_RE = /^\d{17}$/;
const STEAM_PROFILE_URL_RE = /steamcommunity\.com\/profiles\/(\d{17})\/?$/i;
const STEAM_VANITY_URL_RE = /steamcommunity\.com\/id\/([a-zA-Z0-9_-]{2,32})\/?$/i;

export function isSteamId64(value: string): boolean {
	return STEAM_ID64_RE.test(value.trim());
}

export function isSteamId32(value: string): boolean {
	return STEAM_ID32_RE.test(value.trim());
}

export function steamId32To64(steamId32: string): string | null {
	const match = steamId32.trim().match(STEAM_ID32_RE);
	if (!match) return null;
	const y = BigInt(match[1]);
	const z = BigInt(match[2]);
	return (STEAM_ID64_BASE + z * 2n + y).toString();
}

export function steamId64To32(steamId64: string): string | null {
	const cleaned = steamId64.trim();
	if (!STEAM_ID64_RE.test(cleaned)) return null;
	const id = BigInt(cleaned);
	if (id < STEAM_ID64_BASE) return null;
	const diff = id - STEAM_ID64_BASE;
	const y = diff & 1n;
	const z = (diff - y) / 2n;
	return `STEAM_0:${y}:${z}`;
}

export type ParsedPlayerQuery =
	| { kind: 'steam64'; value: string }
	| { kind: 'steam32'; value: string; steam64: string }
	| { kind: 'vanity'; value: string }
	| { kind: 'nick'; value: string };

export function parsePlayerQuery(raw: string): ParsedPlayerQuery {
	const q = raw.trim();
	if (isSteamId64(q)) {
		return { kind: 'steam64', value: q };
	}
	const s64 = steamId32To64(q);
	if (s64) {
		return { kind: 'steam32', value: q.toUpperCase().replace(/^STEAM_[1-5]:/, 'STEAM_0:'), steam64: s64 };
	}
	const profileMatch = q.match(STEAM_PROFILE_URL_RE);
	if (profileMatch) {
		return { kind: 'steam64', value: profileMatch[1] };
	}
	const vanityMatch = q.match(STEAM_VANITY_URL_RE);
	if (vanityMatch) {
		return { kind: 'vanity', value: vanityMatch[1] };
	}
	return { kind: 'nick', value: q };
}

export function parseAdminLabel(admin: string): { name: string; steamId32: string | null; steamId64: string | null } {
	if (!admin || admin === '(Console)' || admin === 'Anti-Cheat' || admin === 'VoteKick') {
		return { name: admin || 'Unknown', steamId32: null, steamId64: null };
	}
	const m = admin.match(/^(.*?)\((STEAM_[0-5]:[01]:\d+)\)\s*$/);
	if (m) {
		const steamId32 = m[2];
		return { name: m[1].trim() || steamId32, steamId32, steamId64: steamId32To64(steamId32) };
	}
	return { name: admin, steamId32: null, steamId64: null };
}

export function slugifyName(name: string): string {
	return name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 40);
}
