import { c as getPlayerFloodFavoriteProps, d as getPlayerFloodRecentRounds, l as getPlayerFloodFavoriteWeapons, p as getPlayerTokenTransactions, s as getPlayerFloodAchievements, u as getPlayerFloodOwnedWeapons } from "../../../../../chunks/players.js";
// src/lib/data/achievementsFm.ts
var FM_ACHIEVEMENTS = [
	{
		id: "cash0",
		name: "Hoboistic",
		desc: "Collect $10,000",
		goal: 1e4,
		hidden: false,
		icon: "money",
		pin: "bronze_pin",
		category: "Progression"
	},
	{
		id: "cash1",
		name: "Lowclass",
		desc: "Collect $100,000",
		goal: 1e5,
		hidden: false,
		icon: "money",
		pin: "silver_pin",
		category: "Progression"
	},
	{
		id: "cash2",
		name: "Dreamer",
		desc: "Collect $500,000",
		goal: 5e5,
		hidden: false,
		icon: "money",
		pin: "gold_pin",
		category: "Progression"
	},
	{
		id: "time0",
		name: "Player",
		desc: "Play for 2 hours",
		goal: 7200,
		hidden: false,
		icon: "time",
		pin: "bronze_pin",
		category: "Progression"
	},
	{
		id: "time1",
		name: "Frequenter",
		desc: "Play for 24 hours",
		goal: 86400,
		hidden: false,
		icon: "time",
		pin: "silver_pin",
		category: "Progression"
	},
	{
		id: "time2",
		name: "Supporter",
		desc: "Play for a week",
		goal: 604800,
		hidden: false,
		icon: "time",
		pin: "gold_pin",
		category: "Progression"
	},
	{
		id: "forumregister",
		name: "Worldwide",
		desc: "Register on the forums at Devinity.org.",
		goal: 1,
		hidden: false,
		icon: "team",
		category: "Social"
	},
	{
		id: "forumpost0",
		name: "Local skid",
		desc: "Make 20 forum posts.",
		goal: 20,
		hidden: true,
		icon: "chart",
		pin: "bronze_pin",
		category: "Social"
	},
	{
		id: "forumpost1",
		name: "Dedicated",
		desc: "Make 100 forum posts.",
		goal: 100,
		hidden: true,
		icon: "chart",
		pin: "silver_pin",
		category: "Social"
	},
	{
		id: "forumpost2",
		name: "Devine",
		desc: "Make 500 forum posts.",
		goal: 500,
		hidden: true,
		icon: "chart",
		pin: "gold_pin",
		category: "Social"
	},
	{
		id: "groupjoin",
		name: "Representin'",
		desc: "Join our official Steam group.",
		goal: 1,
		hidden: false,
		icon: "team",
		category: "Social"
	},
	{
		id: "damage0",
		name: "One hole",
		desc: "Cause 5,000 damage to props.",
		goal: 5e3,
		hidden: false,
		icon: "pistol",
		pin: "bronze_pin",
		category: "Combat"
	},
	{
		id: "damage1",
		name: "Three holes",
		desc: "Cause 50,000 damage to props.",
		goal: 5e4,
		hidden: false,
		icon: "pistol",
		pin: "silver_pin",
		category: "Combat"
	},
	{
		id: "damage2",
		name: "Ninethousand holes",
		desc: "Cause 100,000 damage to props.",
		goal: 1e5,
		hidden: false,
		icon: "pistol",
		pin: "gold_pin",
		category: "Combat"
	},
	{
		id: "destroy0",
		name: "Bender",
		desc: "Do the last damage on 100 props.",
		goal: 100,
		hidden: false,
		icon: "bomb",
		pin: "bronze_pin",
		category: "Combat"
	},
	{
		id: "destroy1",
		name: "Snapper",
		desc: "Do the last damage on 1,000 props.",
		goal: 1e3,
		hidden: false,
		icon: "bomb",
		pin: "silver_pin",
		category: "Combat"
	},
	{
		id: "destroy2",
		name: "Wrecker",
		desc: "Do the last damage on 5,000 props.",
		goal: 5e3,
		hidden: false,
		icon: "bomb",
		pin: "gold_pin",
		category: "Combat"
	},
	{
		id: "burn0",
		name: "Campfire",
		desc: "Set 50 props on fire.",
		goal: 50,
		hidden: false,
		icon: "fire",
		pin: "bronze_pin",
		category: "Combat"
	},
	{
		id: "burn1",
		name: "Bonfire",
		desc: "Set 500 props on fire.",
		goal: 500,
		hidden: false,
		icon: "fire",
		pin: "silver_pin",
		category: "Combat"
	},
	{
		id: "burn2",
		name: "Pyromaniac",
		desc: "Set 1,000 props on fire.",
		goal: 1e3,
		hidden: false,
		icon: "fire",
		pin: "gold_pin",
		category: "Combat"
	},
	{
		id: "extinguish0",
		name: "Try-hard",
		desc: "Extinguish 5 fires.",
		goal: 5,
		hidden: false,
		icon: "extinguisher",
		pin: "bronze_pin",
		category: "Misc"
	},
	{
		id: "extinguish1",
		name: "Firefighter",
		desc: "Extinguish 50 fires.",
		goal: 50,
		hidden: false,
		icon: "extinguisher",
		pin: "silver_pin",
		category: "Misc"
	},
	{
		id: "extinguish2",
		name: "Hero",
		desc: "Extinguish 500 fires.",
		goal: 500,
		hidden: false,
		icon: "extinguisher",
		pin: "gold_pin",
		category: "Misc"
	},
	{
		id: "pirate0",
		name: "Landlubber",
		desc: "Fight in 5 pirate rounds.",
		goal: 5,
		hidden: false,
		icon: "pirate",
		pin: "bronze_pin",
		category: "Events"
	},
	{
		id: "pirate1",
		name: "Pirate",
		desc: "Fight in 20 pirate rounds.",
		goal: 20,
		hidden: false,
		icon: "pirate",
		pin: "silver_pin",
		category: "Events"
	},
	{
		id: "pirate2",
		name: "Captain Sparrow",
		desc: "Fight in 100 pirate rounds.",
		goal: 100,
		hidden: false,
		icon: "pirate",
		pin: "gold_pin",
		category: "Events"
	},
	{
		id: "winner",
		name: "Winner",
		desc: "Make your team win a round.",
		goal: 1,
		hidden: true,
		icon: "team",
		pin: "gold_pin",
		category: "Social"
	},
	{
		id: "teamcreator",
		name: "Founder",
		desc: "Create a team.",
		goal: 1,
		hidden: true,
		icon: "team",
		category: "Social"
	},
	{
		id: "teamkicker",
		name: "Boss",
		desc: "Kick a teammember.",
		goal: 1,
		hidden: true,
		icon: "boot",
		category: "Social"
	},
	{
		id: "lonewolf0",
		name: "One Man Army",
		desc: "Win a round alone.",
		goal: 1,
		hidden: false,
		icon: "wolf",
		pin: "bronze_pin",
		category: "Combat"
	},
	{
		id: "lonewolf1",
		name: "Loner",
		desc: "Win a round alone 10 times.",
		goal: 10,
		hidden: false,
		icon: "wolf",
		pin: "silver_pin",
		category: "Combat"
	},
	{
		id: "lonewolf2",
		name: "Lone Wolf",
		desc: "Win a round alone 50 times.",
		goal: 50,
		hidden: false,
		icon: "wolf",
		pin: "gold_pin",
		category: "Combat"
	},
	{
		id: "rounddamage0",
		name: "Bruce Banner",
		desc: "Cause 500 damage in one round.",
		goal: 500,
		hidden: false,
		icon: "pistol",
		pin: "bronze_pin",
		category: "Combat"
	},
	{
		id: "rounddamage1",
		name: "Hulk",
		desc: "Cause 2,000 damage in one round.",
		goal: 2e3,
		hidden: false,
		icon: "pistol",
		pin: "silver_pin",
		category: "Combat"
	},
	{
		id: "rounddamage2",
		name: "Omnipotent",
		desc: "Cause 4,000 damage in one round.",
		goal: 4e3,
		hidden: false,
		icon: "pistol",
		pin: "gold_pin",
		category: "Combat"
	},
	{
		id: "cash4tokens",
		name: "Richie",
		desc: "Purchase 20 tokens using ingame cash.",
		goal: 20,
		hidden: false,
		icon: "tokens",
		category: "Progression"
	},
	{
		id: "drinker",
		name: "Drinker",
		desc: "Save that precious booze.",
		goal: 1,
		hidden: true,
		icon: "beer",
		category: "Misc"
	},
	{
		id: "toiletpaper",
		name: "That ran out fast",
		desc: "Get a toiletpaper roll destroyed within 30 seconds.",
		goal: 1,
		hidden: true,
		icon: "toiletpaper",
		category: "Misc"
	},
	{
		id: "vending",
		name: "Unimaginative",
		desc: "Build a boat out of only vendingmachines.",
		goal: 1,
		hidden: true,
		icon: "vending",
		category: "Building"
	},
	{
		id: "killzombie0",
		name: "Zombie Slayer",
		desc: "Kill 5 zombies.",
		goal: 5,
		hidden: false,
		icon: "zombie",
		pin: "silver_pin",
		category: "Events"
	},
	{
		id: "killzombie1",
		name: "Survivor",
		desc: "Kill 50 zombies.",
		goal: 50,
		hidden: false,
		icon: "zombie",
		pin: "gold_pin",
		category: "Events"
	},
	{
		id: "killaszombie0",
		name: "Zombieee",
		desc: "Kill a player as a zombie.",
		goal: 1,
		hidden: false,
		icon: "zombie2",
		pin: "silver_pin",
		category: "Events"
	},
	{
		id: "killaszombie1",
		name: "Walking Dead",
		desc: "Kill 10 players as a zombie.",
		goal: 10,
		hidden: false,
		icon: "zombie2",
		pin: "gold_pin",
		category: "Events"
	},
	{
		id: "destroywood",
		name: "Wood Chipper",
		desc: "Destroy 500 wooden props.",
		goal: 500,
		hidden: false,
		icon: "chipper",
		category: "Props"
	},
	{
		id: "destroyplastic",
		name: "Recycle",
		desc: "Destroy 500 plastic props.",
		goal: 500,
		hidden: false,
		icon: "recycle",
		category: "Props"
	},
	{
		id: "destroymetal",
		name: "Smelter",
		desc: "Destroy 500 metal props.",
		goal: 500,
		hidden: false,
		icon: "smelter",
		category: "Props"
	},
	{
		id: "destroymisc",
		name: "Junk Removal",
		desc: "Destroy 500 miscellaneous props.",
		goal: 500,
		hidden: false,
		icon: "box",
		category: "Props"
	},
	{
		id: "destroypallets",
		name: "Benjamin Overkill",
		desc: "Destroy 200 money pallets.",
		goal: 200,
		hidden: false,
		icon: "benjamin",
		category: "Props"
	},
	{
		id: "destroyshelfwbow",
		name: "Magic Arrow",
		desc: "Destroy 75 bookshelves with the Compound Bow.",
		goal: 75,
		hidden: false,
		icon: "magicarrow",
		category: "Props"
	},
	{
		id: "unweldprops",
		name: "Torn Apart",
		desc: "Un-weld 50 props.",
		goal: 50,
		hidden: false,
		icon: "tearingmeapart",
		category: "Props"
	},
	{
		id: "destroyplastbarrels",
		name: "Bareru Hakai",
		desc: "Destroy 300 plastic barrels.",
		goal: 300,
		hidden: false,
		icon: "barrelskull",
		category: "Props"
	},
	{
		id: "destroysnowmen",
		name: "Evaporation",
		desc: "Destroy 20 snowman-related props with the Bazooka.",
		goal: 20,
		hidden: false,
		icon: "snowmanmelt",
		category: "Props"
	},
	{
		id: "destroythin",
		name: "Hole Punch",
		desc: "Destroy 300 thin props.",
		goal: 300,
		hidden: false,
		icon: "hole",
		category: "Props"
	},
	{
		id: "destroyhousehold",
		name: "Spring Cleaning",
		desc: "Destroy 300 household props.",
		goal: 300,
		hidden: false,
		icon: "shovel",
		category: "Props"
	},
	{
		id: "protectbeer",
		name: "Booze Smuggle",
		desc: "Protect 15 beer cases from being destroyed.",
		goal: 15,
		hidden: false,
		icon: "beercrate",
		category: "Props"
	},
	{
		id: "destroybeer",
		name: "Prohibition",
		desc: "Destroy 50 beer cases.",
		goal: 50,
		hidden: false,
		icon: "policehat",
		category: "Props"
	},
	{
		id: "protectpaper",
		name: "Sneeze Guard",
		desc: "Protect 40 paper towel rolls from being destroyed.",
		goal: 40,
		hidden: false,
		icon: "paper",
		category: "Props"
	},
	{
		id: "destroypaper",
		name: "Towel Safari",
		desc: "Destroy 150 paper towel rolls.",
		goal: 150,
		hidden: false,
		icon: "safari",
		category: "Props"
	},
	{
		id: "frankensteincreation",
		name: "Frankenstein Creation",
		desc: "Construct a boat with a minimum of 4 props taken from each category, 10 times.",
		goal: 10,
		hidden: false,
		icon: "frankenstein",
		category: "Building"
	},
	{
		id: "yeoldpirateship",
		name: "Ye Olde Pirate Ship",
		desc: "Construct a boat entirely out of wooden props, 10 times. Must spawn a minimum of 16 props.",
		goal: 10,
		hidden: false,
		icon: "pirateship",
		category: "Building"
	},
	{
		id: "wardinghy",
		name: "War Dinghy",
		desc: "Construct a boat with a minimum health value of 3,000 HP (up to 4,999 HP), 15 times.",
		goal: 15,
		hidden: false,
		icon: "dinghy",
		category: "Building"
	},
	{
		id: "floatingfortress",
		name: "Floating Fortress",
		desc: "Construct a boat with a minimum health value of 5,000 HP, 5 times.",
		goal: 5,
		hidden: false,
		icon: "ship",
		category: "Building"
	},
	{
		id: "halfwayraft",
		name: "Half-Way Raft",
		desc: "Construct a boat out of eight props, 10 times.",
		goal: 10,
		hidden: false,
		icon: "raft8",
		category: "Building"
	},
	{
		id: "deathinsurance",
		name: "Death Insurance",
		desc: "Construct a 12-prop (or larger) boat that is welded to a locker, 5 times.",
		goal: 5,
		hidden: false,
		icon: "lockers",
		category: "Building"
	},
	{
		id: "halloween_participate",
		name: "Nyctophobia",
		desc: "Participate in the annual halloween event.",
		goal: 1,
		hidden: false,
		icon: "reaper",
		category: "Events"
	},
	{
		id: "halloween_pumpkins",
		name: "Pumpkinsoup",
		desc: "Spawn 50 pumpkins during the annual halloween event.",
		goal: 50,
		hidden: true,
		icon: "pumpkin",
		category: "Events"
	},
	{
		id: "halloween_plymdl",
		name: "Masquerade",
		desc: "Equip a halloween player model during the annual halloween event.",
		goal: 1,
		hidden: true,
		icon: "hat",
		category: "Events"
	},
	{
		id: "halloween_spoopy",
		name: "Spoopy",
		desc: "Convey the spookiest creatures by chat.",
		goal: 1,
		hidden: true,
		icon: "skeleton",
		category: "Events"
	},
	{
		id: "halloween_zombieevent",
		name: "Brains!!",
		desc: "Play the zombie event during the annual halloween event.",
		goal: 1,
		hidden: true,
		icon: "tomb",
		category: "Events"
	},
	{
		id: "christmas_participate",
		name: "Merry Christmas",
		desc: "Participate in the annual christmas event.",
		goal: 1,
		hidden: false,
		icon: "christmas3",
		category: "Events"
	},
	{
		id: "christmas_candycane",
		name: "Santinator",
		desc: "Spread the candy cane to 5 other players during the annual christmas event.",
		goal: 5,
		hidden: true,
		icon: "candycane",
		category: "Events"
	},
	{
		id: "christmas_merry",
		name: "Ho ho ho",
		desc: "Speak the magic two words in chat.",
		goal: 1,
		hidden: true,
		icon: "christmas",
		category: "Events"
	},
	{
		id: "christmas_snow",
		name: "Let it snow!",
		desc: "Crank up the winter feeling.",
		goal: 1,
		hidden: true,
		icon: "christmas2",
		category: "Events"
	}
];
// src/routes/players/[steamId64]/flood/+page.server.ts
var load = async ({ parent, url }) => {
	const { player } = await parent();
	const tab = url.searchParams.get("tab") ?? "achievements";
	const scope = url.searchParams.get("scope") === "lifetime" ? "lifetime" : "recent";
	if (tab === "props") return {
		tab,
		scope,
		props: await getPlayerFloodFavoriteProps(player.id, scope)
	};
	if (tab === "weapons") return {
		tab,
		scope,
		favWeapons: await getPlayerFloodFavoriteWeapons(player.id, scope)
	};
	if (tab === "owned") return {
		tab,
		scope,
		ownedWeapons: await getPlayerFloodOwnedWeapons(player.id)
	};
	if (tab === "rounds") return {
		tab,
		scope,
		recentRounds: await getPlayerFloodRecentRounds(player.id, 40)
	};
	if (tab === "tokens") return {
		tab,
		scope,
		tokenTx: await getPlayerTokenTransactions(player.id, 60)
	};
	const rawAch = await getPlayerFloodAchievements(player.id);
	const valMap = new Map(rawAch.map((a) => [a.achkey, a.value]));
	return {
		tab: "achievements",
		scope,
		achievements: FM_ACHIEVEMENTS.map((meta) => {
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