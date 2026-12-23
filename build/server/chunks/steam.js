import { env } from "node:process";
// src/lib/server/steam.ts
var MAX_CACHE_ENTRIES = 2e3;
var POSITIVE_TTL_MS = 864e5;
var NEGATIVE_TTL_MS = 36e5;
var REQUEST_TIMEOUT_MS = 4e3;
var profileCache = /* @__PURE__ */ new Map();
var bansCache = /* @__PURE__ */ new Map();
var vanityCache = /* @__PURE__ */ new Map();
function getCached(map, key) {
	const entry = map.get(key);
	if (!entry) return {
		hit: false,
		value: null
	};
	if (Date.now() > entry.expiresAt) {
		map.delete(key);
		return {
			hit: false,
			value: null
		};
	}
	map.delete(key);
	map.set(key, entry);
	return {
		hit: true,
		value: entry.value
	};
}
function setCached(map, key, value) {
	if (map.size >= MAX_CACHE_ENTRIES) {
		const oldest = map.keys().next().value;
		if (oldest !== void 0) map.delete(oldest);
	}
	map.set(key, {
		value,
		expiresAt: Date.now() + (value === null ? NEGATIVE_TTL_MS : POSITIVE_TTL_MS)
	});
}
function isSteamApiEnabled() {
	return Boolean(env.STEAM_API_KEY && env.STEAM_API_KEY.trim().length > 0);
}
async function steamFetch(url) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	try {
		const res = await fetch(url, { signal: controller.signal });
		if (!res.ok) return null;
		return await res.json();
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
}
async function getSteamProfile(steamId64) {
	const key = env.STEAM_API_KEY?.trim();
	if (!key || !/^\d{17}$/.test(steamId64)) return null;
	const cached = getCached(profileCache, steamId64);
	if (cached.hit) return cached.value;
	const player = (await steamFetch(`https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${encodeURIComponent(key)}&steamids=${steamId64}`))?.response?.players?.[0] ?? null;
	setCached(profileCache, steamId64, player);
	return player;
}
async function getSteamProfilesBatch(steamIds64) {
	const key = env.STEAM_API_KEY?.trim();
	const result = {};
	if (!key || steamIds64.length === 0) return result;
	const missing = [];
	for (const id of new Set(steamIds64)) {
		if (!/^\d{17}$/.test(id)) continue;
		const cached = getCached(profileCache, id);
		if (cached.hit) {
			if (cached.value) result[id] = cached.value;
		} else missing.push(id);
	}
	for (let i = 0; i < missing.length; i += 100) {
		const chunk = missing.slice(i, i + 100);
		const data = await steamFetch(`https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${encodeURIComponent(key)}&steamids=${chunk.join(",")}`);
		const found = /* @__PURE__ */ new Set();
		for (const p of data?.response?.players ?? []) {
			setCached(profileCache, p.steamid, p);
			result[p.steamid] = p;
			found.add(p.steamid);
		}
		for (const id of chunk) if (!found.has(id)) setCached(profileCache, id, null);
	}
	return result;
}
async function getSteamBans(steamId64) {
	const key = env.STEAM_API_KEY?.trim();
	if (!key || !/^\d{17}$/.test(steamId64)) return null;
	const cached = getCached(bansCache, steamId64);
	if (cached.hit) return cached.value;
	const bans = (await steamFetch(`https://api.steampowered.com/ISteamUser/GetPlayerBans/v1/?key=${encodeURIComponent(key)}&steamids=${steamId64}`))?.players?.[0] ?? null;
	setCached(bansCache, steamId64, bans);
	return bans;
}
async function resolveSteamVanity(vanity) {
	const key = env.STEAM_API_KEY?.trim();
	const cleaned = vanity.trim().toLowerCase();
	if (!key || !/^[a-z0-9_-]{2,32}$/.test(cleaned)) return null;
	const cached = getCached(vanityCache, cleaned);
	if (cached.hit) return cached.value;
	const data = await steamFetch(`https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/?key=${encodeURIComponent(key)}&vanityurl=${encodeURIComponent(cleaned)}`);
	const resolved = data?.response?.success === 1 && data.response.steamid ? data.response.steamid : null;
	setCached(vanityCache, cleaned, resolved);
	return resolved;
}
export { resolveSteamVanity as a, isSteamApiEnabled as i, getSteamProfile as n, getSteamProfilesBatch as r, getSteamBans as t };

//# sourceMappingURL=steam.js.map