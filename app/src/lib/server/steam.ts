import { env } from 'node:process';
import type { SteamBans, SteamProfile } from './db/types';

interface CacheEntry<T> {
	value: T | null;
	expiresAt: number;
}

const MAX_CACHE_ENTRIES = 2000;
const POSITIVE_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const NEGATIVE_TTL_MS = 60 * 60 * 1000; // 1h
const REQUEST_TIMEOUT_MS = 4000;

const profileCache = new Map<string, CacheEntry<SteamProfile>>();
const bansCache = new Map<string, CacheEntry<SteamBans>>();
const vanityCache = new Map<string, CacheEntry<string>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): { hit: boolean; value: T | null } {
	const entry = map.get(key);
	if (!entry) return { hit: false, value: null };
	if (Date.now() > entry.expiresAt) {
		map.delete(key);
		return { hit: false, value: null };
	}
	// Refresh insertion order for simple LRU eviction
	map.delete(key);
	map.set(key, entry);
	return { hit: true, value: entry.value };
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T | null): void {
	if (map.size >= MAX_CACHE_ENTRIES) {
		const oldest = map.keys().next().value;
		if (oldest !== undefined) map.delete(oldest);
	}
	map.set(key, {
		value,
		expiresAt: Date.now() + (value === null ? NEGATIVE_TTL_MS : POSITIVE_TTL_MS)
	});
}

export function isSteamApiEnabled(): boolean {
	return Boolean(env.STEAM_API_KEY && env.STEAM_API_KEY.trim().length > 0);
}

async function steamFetch<T>(url: string): Promise<T | null> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
	try {
		const res = await fetch(url, { signal: controller.signal });
		if (!res.ok) return null;
		return (await res.json()) as T;
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
}

export async function getSteamProfile(steamId64: string): Promise<SteamProfile | null> {
	const key = env.STEAM_API_KEY?.trim();
	if (!key || !/^\d{17}$/.test(steamId64)) return null;
	const cached = getCached(profileCache, steamId64);
	if (cached.hit) return cached.value;

	const url = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${encodeURIComponent(key)}&steamids=${steamId64}`;
	const data = await steamFetch<{ response?: { players?: SteamProfile[] } }>(url);
	const player = data?.response?.players?.[0] ?? null;
	setCached(profileCache, steamId64, player);
	return player;
}

export async function getSteamProfilesBatch(steamIds64: string[]): Promise<Record<string, SteamProfile>> {
	const key = env.STEAM_API_KEY?.trim();
	const result: Record<string, SteamProfile> = {};
	if (!key || steamIds64.length === 0) return result;

	const missing: string[] = [];
	for (const id of new Set(steamIds64)) {
		if (!/^\d{17}$/.test(id)) continue;
		const cached = getCached(profileCache, id);
		if (cached.hit) {
			if (cached.value) result[id] = cached.value;
		} else {
			missing.push(id);
		}
	}

	// Steam API accepts up to 100 IDs per request
	for (let i = 0; i < missing.length; i += 100) {
		const chunk = missing.slice(i, i + 100);
		const url = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${encodeURIComponent(key)}&steamids=${chunk.join(',')}`;
		const data = await steamFetch<{ response?: { players?: SteamProfile[] } }>(url);
		const found = new Set<string>();
		for (const p of data?.response?.players ?? []) {
			setCached(profileCache, p.steamid, p);
			result[p.steamid] = p;
			found.add(p.steamid);
		}
		for (const id of chunk) {
			if (!found.has(id)) setCached(profileCache, id, null);
		}
	}
	return result;
}

export async function getSteamBans(steamId64: string): Promise<SteamBans | null> {
	const key = env.STEAM_API_KEY?.trim();
	if (!key || !/^\d{17}$/.test(steamId64)) return null;
	const cached = getCached(bansCache, steamId64);
	if (cached.hit) return cached.value;

	const url = `https://api.steampowered.com/ISteamUser/GetPlayerBans/v1/?key=${encodeURIComponent(key)}&steamids=${steamId64}`;
	const data = await steamFetch<{ players?: SteamBans[] }>(url);
	const bans = data?.players?.[0] ?? null;
	setCached(bansCache, steamId64, bans);
	return bans;
}

export async function resolveSteamVanity(vanity: string): Promise<string | null> {
	const key = env.STEAM_API_KEY?.trim();
	const cleaned = vanity.trim().toLowerCase();
	if (!key || !/^[a-z0-9_-]{2,32}$/.test(cleaned)) return null;
	const cached = getCached(vanityCache, cleaned);
	if (cached.hit) return cached.value;

	const url = `https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/?key=${encodeURIComponent(key)}&vanityurl=${encodeURIComponent(cleaned)}`;
	const data = await steamFetch<{ response?: { success?: number; steamid?: string } }>(url);
	const resolved = data?.response?.success === 1 && data.response.steamid ? data.response.steamid : null;
	setCached(vanityCache, cleaned, resolved);
	return resolved;
}
