// src/lib/data/constants.ts
var FLOOD_EVENTS = [
	{
		key: "normal",
		label: "Normal"
	},
	{
		key: "acid",
		label: "Acid"
	},
	{
		key: "freeze",
		label: "Freeze"
	},
	{
		key: "haste",
		label: "Haste"
	},
	{
		key: "juggernaut",
		label: "Juggernaut"
	},
	{
		key: "limitless",
		label: "Limitless"
	},
	{
		key: "mortar",
		label: "Mortar"
	},
	{
		key: "oneweapon",
		label: "One Weapon"
	},
	{
		key: "pirate",
		label: "Pirate"
	},
	{
		key: "randomweapons",
		label: "Random Weapons"
	},
	{
		key: "rope",
		label: "Rope"
	},
	{
		key: "roulette",
		label: "Roulette"
	},
	{
		key: "scramble",
		label: "Scramble"
	},
	{
		key: "team",
		label: "Team"
	},
	{
		key: "zombie",
		label: "Zombie"
	}
];
var FLOOD_SERVERS = [
	"EU3",
	"US1",
	"EU2",
	"US3",
	"TEST"
];
function formatEventName(event) {
	if (!event) return "Normal";
	if (event === "randomweap") return "Random Weapons";
	if (event === "buildtotop") return "Build to Top";
	const found = FLOOD_EVENTS.find((e) => e.key === event);
	if (found) return found.label;
	return event.charAt(0).toUpperCase() + event.slice(1);
}
/** Autoplay phase bitmask labels inferred from songs_new/songRequests_songs. */
var SONG_PHASE_BITS = [
	{
		bit: 1,
		label: "Build"
	},
	{
		bit: 2,
		label: "Prepare"
	},
	{
		bit: 4,
		label: "Flood"
	},
	{
		bit: 8,
		label: "Fight"
	},
	{
		bit: 16,
		label: "Reflect"
	}
];
function decodePhaseMask(mask) {
	return SONG_PHASE_BITS.filter((p) => (mask & p.bit) !== 0).map((p) => p.label);
}
var SNAPSHOT_DATE_LABEL = "Oct 18, 2024";
var DPL_SNAPSHOT_DATE_LABEL = "Oct 21, 2024";
export { decodePhaseMask as a, SNAPSHOT_DATE_LABEL as i, FLOOD_EVENTS as n, formatEventName as o, FLOOD_SERVERS as r, DPL_SNAPSHOT_DATE_LABEL as t };

//# sourceMappingURL=constants.js.map