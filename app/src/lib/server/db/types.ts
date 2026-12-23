export interface SteamProfile {
	steamid: string;
	personaname: string;
	avatarfull: string;
	avatarmedium: string;
	profileurl: string;
	timecreated?: number;
	loccountrycode?: string;
}

export interface SteamBans {
	CommunityBanned: boolean;
	VACBanned: boolean;
	NumberOfVACBans: number;
	DaysSinceLastBan: number;
	NumberOfGameBans: number;
	EconomyBan: string;
}

export interface OverviewStats {
	totalPlayers: number;
	brPlayers: number;
	totalRounds: number;
	allRounds: number;
	totalPlaytimeSec: number;
	totalCash: number;
	avgCash: number;
	totalTokens: number;
	totalDamage: number;
	totalDestroyed: number;
	totalPropsUsed: number;
	totalShotsFired: number;
	totalSessions: number;
	totalInfractions: number;
	totalBans: number;
	totalBrKills: number;
	totalBrCoins: number;
	avgRoundDuration: number;
	avgAchievements: number;
	playersLast24h: number;
	playersLast7d: number;
	playersLast30d: number;
	playersLastYear: number;
	totalSongs: number;
	totalSummerSongs: number;
	totalSongRequests: number;
	serverStatsSnapshots: number;
	propStatsSnapshots: number;
}

export interface LabelValue {
	label: string;
	value: number;
}

export interface PlayerRow {
	id: number;
	steamid: string;
	steamid64: string | null;
	nick: string;
	cash: string | number;
	exp: string | number;
	playtime: string | number;
	nationality: string | null;
	viprank: number;
	damage: string | number;
	destroyed: string | number;
	cashearned: string | number;
	roundswon: number;
	rounds: number;
	lastplayed: Date | string | null;
	joined: Date | string | null;
	plvl: number;
	wepvalue: string | number;
	achcount: number;
	isbanned: boolean;
	br_kills?: number | null;
	br_deaths?: number | null;
	br_roundswon?: number | null;
	br_rounds?: number | null;
	br_playtime?: string | number | null;
	br_kd?: number | null;
}

export interface InfractionRow {
	id: number;
	perpsteamid: string;
	perpsteamid64: string | null;
	perpnick: string | null;
	unbanat: Date | string | null;
	is_permanent: boolean;
	date: Date | string;
	adminsteamid: string;
	adminsteamid64: string | null;
	adminnick: string;
	current_admin_nick?: string | null;
	is_anticheat: boolean;
	is_votekick: boolean;
	clean_reason: string;
	reason: string;
	threadid: number | null;
	type: string;
	cluster: string;
	removed: boolean;
}

export interface BanRow {
	steamid: string;
	steamid64: string | null;
	name: string | null;
	admin: string;
	clean_admin: string;
	reason: string;
	clean_reason: string;
	is_permanent: boolean;
	is_anticheat: boolean;
	banned_at: Date | string | null;
	unban_at: Date | string | null;
	modified_time: string | null;
	modified_admin: string | null;
	infraction_id: number | null;
}
