import { a as getPlayerBrCombat, i as getPlayerBrCoinTransactions, o as getPlayerBrItems, r as getPlayerBrAchievements } from "../../../../../chunks/players.js";
// src/lib/data/achievementsBr.ts
var BR_ACHIEVEMENTS = [
	{
		id: "marksman",
		name: "Marksman",
		desc: "Pick up a sniper",
		goal: 1,
		exp: 200,
		hidden: false
	},
	{
		id: "badmanners",
		name: "Bad Mannered",
		desc: "Kill and t-bag 5 enemies in one round",
		goal: 1,
		exp: 1e3,
		hidden: false
	},
	{
		id: "demolition",
		name: "Demolition",
		desc: "Kill 5 players with the grenades",
		goal: 5,
		exp: 750,
		hidden: false
	},
	{
		id: "proficient",
		name: "Proficient",
		desc: "Get a kill with every gun in the game",
		goal: 1,
		exp: 1500,
		hidden: false
	},
	{
		id: "expert",
		name: "Expert",
		desc: "Get 10 kills with every gun in the game",
		goal: 10,
		exp: 5e3,
		hidden: false,
		req: "proficient"
	},
	{
		id: "juandeag",
		name: "Juan deag",
		desc: "Get a headshot with a deagle",
		goal: 1,
		exp: 500,
		hidden: false
	},
	{
		id: "lonewolf",
		name: "Lone wolf",
		desc: "Win a round alone against 20 opponents",
		goal: 1,
		exp: 1e3,
		hidden: false
	},
	{
		id: "winner",
		name: "Winner",
		desc: "Win a game",
		goal: 1,
		exp: 1e3,
		hidden: false
	},
	{
		id: "veteran",
		name: "Veteran",
		desc: "Win 10 games",
		goal: 10,
		exp: 2500,
		hidden: false,
		req: "winner"
	},
	{
		id: "gunslinger",
		name: "Gunslinger",
		desc: "Win a round using only the raging bull (min 10 players)",
		goal: 1,
		exp: 1500,
		hidden: false
	},
	{
		id: "thug",
		name: "Thug",
		desc: "Win a round using only the knife (min 10 players)",
		goal: 1,
		exp: 1500,
		hidden: false
	},
	{
		id: "cultappr",
		name: "Cultural Appropriation",
		desc: "T-bag a hula doll",
		goal: 1,
		exp: 2e3,
		hidden: false
	},
	{
		id: "navyseal",
		name: "Navy Seal",
		desc: "Get a kill whilst in the water",
		goal: 1,
		exp: 500,
		hidden: false
	},
	{
		id: "spaghett",
		name: "Spaghett",
		desc: "Fall to your death from the plane",
		goal: 1,
		exp: 200,
		hidden: true
	},
	{
		id: "enlister",
		name: "Early Enlister",
		desc: "Drop from the plane within 2 seconds of spawning",
		goal: 1,
		exp: 200,
		hidden: true
	},
	{
		id: "daredevil",
		name: "Dare Devil",
		desc: "Deploy the parachute less than 5 meters from the surface",
		goal: 1,
		exp: 200,
		hidden: true
	},
	{
		id: "meleekill",
		name: "Close-up",
		desc: "Kill an enemy with a melee weapon",
		goal: 1,
		exp: 500,
		hidden: true
	},
	{
		id: "bullethell",
		name: "Bullet Hell",
		desc: "Shoot more than 100 bullets in one round",
		goal: 1,
		exp: 300,
		hidden: false
	},
	{
		id: "assassin",
		name: "Assassin",
		desc: "Backstab a player whilst they have a sniper equipped",
		goal: 1,
		exp: 750,
		hidden: true
	},
	{
		id: "leafclov",
		name: "Four Leaf Clover",
		desc: "Escape a fight with 1hp",
		goal: 1,
		exp: 750,
		hidden: true
	},
	{
		id: "sharkfood",
		name: "Shark Food",
		desc: "Drown",
		goal: 1,
		exp: 200,
		hidden: true
	},
	{
		id: "deadeye",
		name: "Deadeye",
		desc: "Shoot 10 or more bullets and end the round with 100% accuracy",
		goal: 1,
		exp: 750,
		hidden: false
	},
	{
		id: "twbs",
		name: "Two Birds One Stone",
		desc: "Kill two enemies with one grenade",
		goal: 1,
		exp: 1e3,
		hidden: false
	},
	{
		id: "martyrdom",
		name: "Martyrdom",
		desc: "Kill an enemy with a grenade after you've died",
		goal: 1,
		exp: 750,
		hidden: false
	},
	{
		id: "first",
		name: "First",
		desc: "Get a kill",
		goal: 1,
		exp: 50,
		hidden: false
	},
	{
		id: "hattrick",
		name: "Hat-trick",
		desc: "Get 3 kills in a round",
		goal: 1,
		exp: 400,
		hidden: false
	},
	{
		id: "pro",
		name: "Pro",
		desc: "Get 5 kills in a round",
		goal: 1,
		exp: 1e3,
		hidden: false
	},
	{
		id: "aimware",
		name: "Aimware",
		desc: "Win a round using only headshots",
		goal: 1,
		exp: 1e3,
		hidden: false
	},
	{
		id: "bear",
		name: "Bear Grylls",
		desc: "Last survivor in a pre-game free-for-all",
		goal: 1,
		exp: 400,
		hidden: false
	},
	{
		id: "prejac",
		name: "Prejaculation",
		desc: "Score the most kills during a pre-game free-for-all",
		goal: 1,
		exp: 300,
		hidden: false
	}
];
// src/routes/players/[steamId64]/battle-royale/+page.server.ts
var load = async ({ parent, url }) => {
	const { player } = await parent();
	const tab = url.searchParams.get("tab") ?? "achievements";
	if (tab === "kills" || tab === "deaths") return {
		tab,
		combat: await getPlayerBrCombat(player.id)
	};
	if (tab === "items") return {
		tab,
		items: await getPlayerBrItems(player.id)
	};
	if (tab === "coins") return {
		tab,
		coinTx: await getPlayerBrCoinTransactions(player.id, 60)
	};
	const rawAch = await getPlayerBrAchievements(player.id);
	const valMap = new Map(rawAch.map((a) => [a.achkey, a.value]));
	return {
		tab: "achievements",
		achievements: BR_ACHIEVEMENTS.map((meta) => {
			const rawVal = valMap.get(meta.id) ?? 0;
			const unlocked = rawVal === -1;
			const progress = unlocked ? 100 : Math.min(100, Math.round(rawVal / Math.max(1, meta.goal) * 100));
			return {
				...meta,
				value: rawVal,
				unlocked,
				progress
			};
		}).sort((a, b) => b.progress !== a.progress ? b.progress - a.progress : a.name.localeCompare(b.name))
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map