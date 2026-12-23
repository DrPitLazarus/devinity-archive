import { g as escape_html, i as derived, t as attr_class, u as stringify } from "./server2.js";
// src/lib/data/vipRanks.ts
/** Fixed 0..10 mapping matching shared_funcs.php and rounds_players.curviprank (ApiBase.php previously omitted rank 10). */
var VIP_RANKS = {
	0: {
		rank: 0,
		name: "Player",
		shortName: "Player",
		isStaff: false,
		badgeClass: "bg-zinc-800/80 text-zinc-300 border-zinc-700/70"
	},
	1: {
		rank: 1,
		name: "Bronze VIP",
		shortName: "Bronze",
		isStaff: false,
		badgeClass: "bg-amber-950/60 text-amber-400 border-amber-700/50"
	},
	2: {
		rank: 2,
		name: "Silver VIP",
		shortName: "Silver",
		isStaff: false,
		badgeClass: "bg-slate-800/70 text-slate-200 border-slate-500/50"
	},
	3: {
		rank: 3,
		name: "Gold VIP",
		shortName: "Gold",
		isStaff: false,
		badgeClass: "bg-yellow-950/60 text-yellow-300 border-yellow-600/50"
	},
	4: {
		rank: 4,
		name: "Platinum VIP",
		shortName: "Platinum",
		isStaff: false,
		badgeClass: "bg-cyan-950/60 text-cyan-200 border-cyan-500/50"
	},
	5: {
		rank: 5,
		name: "Junior Moderator",
		shortName: "Jr. Mod",
		isStaff: true,
		badgeClass: "bg-emerald-950/70 text-emerald-300 border-emerald-600/50"
	},
	6: {
		rank: 6,
		name: "Moderator",
		shortName: "Mod",
		isStaff: true,
		badgeClass: "bg-green-950/70 text-green-300 border-green-500/50"
	},
	7: {
		rank: 7,
		name: "Senior Moderator",
		shortName: "Sr. Mod",
		isStaff: true,
		badgeClass: "bg-teal-950/70 text-teal-200 border-teal-500/50"
	},
	8: {
		rank: 8,
		name: "Admin",
		shortName: "Admin",
		isStaff: true,
		badgeClass: "bg-sky-950/70 text-sky-300 border-sky-500/50"
	},
	9: {
		rank: 9,
		name: "Super Admin",
		shortName: "Super Admin",
		isStaff: true,
		badgeClass: "bg-violet-950/70 text-violet-300 border-violet-500/50"
	},
	10: {
		rank: 10,
		name: "Founder",
		shortName: "Founder",
		isStaff: true,
		badgeClass: "bg-rose-950/70 text-rose-300 border-rose-500/50"
	}
};
function getVipRank(rank) {
	if (rank == null || !(rank in VIP_RANKS)) return VIP_RANKS[0];
	return VIP_RANKS[rank];
}
// src/lib/components/RankBadge.svelte
function RankBadge($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { rank, short = false } = $$props;
		const info = derived(() => getVipRank(rank));
		$$renderer.push(`<span${attr_class(`badge ${stringify(info().badgeClass)}`)}>${escape_html(short ? info().shortName : info().name)}</span>`);
	});
}
export { VIP_RANKS as n, RankBadge as t };

//# sourceMappingURL=RankBadge.js.map