// src/lib/utils/steamId.ts
var STEAM_ID64_BASE = 76561197960265728n;
var STEAM_ID32_RE = /^STEAM_[0-5]:([01]):(\d+)$/;
var STEAM_ID64_RE = /^\d{17}$/;
var STEAM_PROFILE_URL_RE = /steamcommunity\.com\/profiles\/(\d{17})\/?$/i;
var STEAM_VANITY_URL_RE = /steamcommunity\.com\/id\/([a-zA-Z0-9_-]{2,32})\/?$/i;
function isSteamId64(value) {
	return STEAM_ID64_RE.test(value.trim());
}
function steamId32To64(steamId32) {
	const match = steamId32.trim().match(STEAM_ID32_RE);
	if (!match) return null;
	const y = BigInt(match[1]);
	return (STEAM_ID64_BASE + BigInt(match[2]) * 2n + y).toString();
}
function steamId64To32(steamId64) {
	const cleaned = steamId64.trim();
	if (!STEAM_ID64_RE.test(cleaned)) return null;
	const id = BigInt(cleaned);
	if (id < STEAM_ID64_BASE) return null;
	const diff = id - STEAM_ID64_BASE;
	const y = diff & 1n;
	return `STEAM_0:${y}:${(diff - y) / 2n}`;
}
function parsePlayerQuery(raw) {
	const q = raw.trim();
	if (isSteamId64(q)) return {
		kind: "steam64",
		value: q
	};
	const s64 = steamId32To64(q);
	if (s64) return {
		kind: "steam32",
		value: q.toUpperCase().replace(/^STEAM_[1-5]:/, "STEAM_0:"),
		steam64: s64
	};
	const profileMatch = q.match(STEAM_PROFILE_URL_RE);
	if (profileMatch) return {
		kind: "steam64",
		value: profileMatch[1]
	};
	const vanityMatch = q.match(STEAM_VANITY_URL_RE);
	if (vanityMatch) return {
		kind: "vanity",
		value: vanityMatch[1]
	};
	return {
		kind: "nick",
		value: q
	};
}
function parseAdminLabel(admin) {
	if (!admin || admin === "(Console)" || admin === "Anti-Cheat" || admin === "VoteKick") return {
		name: admin || "Unknown",
		steamId32: null,
		steamId64: null
	};
	const m = admin.match(/^(.*?)\((STEAM_[0-5]:[01]:\d+)\)\s*$/);
	if (m) {
		const steamId32 = m[2];
		return {
			name: m[1].trim() || steamId32,
			steamId32,
			steamId64: steamId32To64(steamId32)
		};
	}
	return {
		name: admin,
		steamId32: null,
		steamId64: null
	};
}
export { parsePlayerQuery as n, steamId64To32 as r, parseAdminLabel as t };

//# sourceMappingURL=steamId.js.map