import { create_server } from './index.js';
const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	app_dir: "_app",
	app_path: "_app",
	assets: new Set(["archive/devinity_logo.svg","archive/devinity_logo_full_white.svg","archive/fmachievements/barrelskull.png","archive/fmachievements/beer.png","archive/fmachievements/beercrate.png","archive/fmachievements/benjamin.png","archive/fmachievements/bomb.png","archive/fmachievements/boot.png","archive/fmachievements/box.png","archive/fmachievements/boxer.png","archive/fmachievements/briefcase.png","archive/fmachievements/bronze.png","archive/fmachievements/bronze_pin.png","archive/fmachievements/candycane.png","archive/fmachievements/cannon.png","archive/fmachievements/chart.png","archive/fmachievements/chipper.png","archive/fmachievements/christmas.png","archive/fmachievements/christmas2.png","archive/fmachievements/christmas3.png","archive/fmachievements/death.png","archive/fmachievements/dinghy.png","archive/fmachievements/extinguisher.png","archive/fmachievements/fire.png","archive/fmachievements/frankenstein.png","archive/fmachievements/gold.png","archive/fmachievements/gold_pin.png","archive/fmachievements/haste.png","archive/fmachievements/hat.png","archive/fmachievements/heart.png","archive/fmachievements/hole.png","archive/fmachievements/lockers.png","archive/fmachievements/magicarrow.png","archive/fmachievements/molecule.png","archive/fmachievements/money.png","archive/fmachievements/paper.png","archive/fmachievements/pirate.png","archive/fmachievements/pirateship.png","archive/fmachievements/pistol.png","archive/fmachievements/policehat.png","archive/fmachievements/pukecash.png","archive/fmachievements/pumpkin.png","archive/fmachievements/pyramid.png","archive/fmachievements/raft8.png","archive/fmachievements/rainbow.png","archive/fmachievements/reaper.png","archive/fmachievements/recycle.png","archive/fmachievements/safari.png","archive/fmachievements/ship.png","archive/fmachievements/shovel.png","archive/fmachievements/silver.png","archive/fmachievements/silver_pin.png","archive/fmachievements/skeleton.png","archive/fmachievements/smelter.png","archive/fmachievements/snowmanmelt.png","archive/fmachievements/sword.png","archive/fmachievements/target.png","archive/fmachievements/team.png","archive/fmachievements/tearingmeapart.png","archive/fmachievements/time.png","archive/fmachievements/toiletpaper.png","archive/fmachievements/tokens.png","archive/fmachievements/tomb.png","archive/fmachievements/trickbag.png","archive/fmachievements/vader.png","archive/fmachievements/vending.png","archive/fmachievements/wolf.png","archive/fmachievements/zombie.png","archive/fmachievements/zombie2.png","archive/unknown.png"]),
	mime_types: {".svg":"image/svg+xml",".png":"image/png"},
	client: {start:"_app/immutable/entry/start.Cu2aOhjr.js",app:"_app/immutable/entry/app.BdGmmukK.js",imports:["_app/immutable/entry/start.Cu2aOhjr.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/R788qrqa.js","_app/immutable/chunks/D1VS7rS_.js","_app/immutable/chunks/Dj9jSKbw.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/DOFytxNY.js","_app/immutable/entry/app.BdGmmukK.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
	
	nodes: [
		__memo(() => import('./nodes/0.js')),
		__memo(() => import('./nodes/1.js')),
		__memo(() => import('./nodes/2.js')),
		__memo(() => import('./nodes/3.js')),
		__memo(() => import('./nodes/4.js')),
		__memo(() => import('./nodes/5.js')),
		__memo(() => import('./nodes/6.js')),
		__memo(() => import('./nodes/7.js')),
		__memo(() => import('./nodes/8.js')),
		__memo(() => import('./nodes/9.js')),
		__memo(() => import('./nodes/10.js')),
		__memo(() => import('./nodes/11.js')),
		__memo(() => import('./nodes/12.js')),
		__memo(() => import('./nodes/13.js')),
		__memo(() => import('./nodes/14.js')),
		__memo(() => import('./nodes/15.js')),
		__memo(() => import('./nodes/16.js')),
		__memo(() => import('./nodes/17.js')),
		__memo(() => import('./nodes/18.js')),
		__memo(() => import('./nodes/19.js')),
		__memo(() => import('./nodes/20.js'))
	],
	remotes: {
		
	},
	routes: [
		{
			id: "/",
			pattern: /^\/$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 4 },
			endpoint: null
		},
		{
			id: "/api/health",
			pattern: /^\/api\/health\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/health/_server.ts.js'))
		},
		{
			id: "/api/props/[id]",
			pattern: /^\/api\/props\/([^/]+?)\/?$/,
			params: [{"name":"id","optional":false,"rest":false,"chained":false}],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/props/_id_/_server.ts.js'))
		},
		{
			id: "/api/search",
			pattern: /^\/api\/search\/?$/,
			params: [],
			page: null,
			endpoint: __memo(() => import('./entries/endpoints/api/search/_server.ts.js'))
		},
		{
			id: "/archive",
			pattern: /^\/archive\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 5 },
			endpoint: null
		},
		{
			id: "/infractions",
			pattern: /^\/infractions\/?$/,
			params: [],
			page: { layouts: [0,2,], errors: [1,,], leaf: 6 },
			endpoint: null
		},
		{
			id: "/infractions/bans",
			pattern: /^\/infractions\/bans\/?$/,
			params: [],
			page: { layouts: [0,2,], errors: [1,,], leaf: 7 },
			endpoint: null
		},
		{
			id: "/infractions/history",
			pattern: /^\/infractions\/history\/?$/,
			params: [],
			page: { layouts: [0,2,], errors: [1,,], leaf: 8 },
			endpoint: null
		},
		{
			id: "/players",
			pattern: /^\/players\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 9 },
			endpoint: null
		},
		{
			id: "/players/[steamId64]",
			pattern: /^\/players\/([^/]+?)\/?$/,
			params: [{"name":"steamId64","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,3,], errors: [1,,], leaf: 10 },
			endpoint: null
		},
		{
			id: "/players/[steamId64]/activity",
			pattern: /^\/players\/([^/]+?)\/activity\/?$/,
			params: [{"name":"steamId64","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,3,], errors: [1,,], leaf: 11 },
			endpoint: null
		},
		{
			id: "/players/[steamId64]/battle-royale",
			pattern: /^\/players\/([^/]+?)\/battle-royale\/?$/,
			params: [{"name":"steamId64","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,3,], errors: [1,,], leaf: 12 },
			endpoint: null
		},
		{
			id: "/players/[steamId64]/flood",
			pattern: /^\/players\/([^/]+?)\/flood\/?$/,
			params: [{"name":"steamId64","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,3,], errors: [1,,], leaf: 13 },
			endpoint: null
		},
		{
			id: "/props",
			pattern: /^\/props\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 14 },
			endpoint: null
		},
		{
			id: "/rounds",
			pattern: /^\/rounds\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 15 },
			endpoint: null
		},
		{
			id: "/rounds/[id]",
			pattern: /^\/rounds\/([^/]+?)\/?$/,
			params: [{"name":"id","optional":false,"rest":false,"chained":false}],
			page: { layouts: [0,], errors: [1,], leaf: 16 },
			endpoint: null
		},
		{
			id: "/songs",
			pattern: /^\/songs\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 17 },
			endpoint: null
		},
		{
			id: "/staff",
			pattern: /^\/staff\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 18 },
			endpoint: null
		},
		{
			id: "/stats",
			pattern: /^\/stats\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 19 },
			endpoint: null
		},
		{
			id: "/weapons",
			pattern: /^\/weapons\/?$/,
			params: [],
			page: { layouts: [0,], errors: [1,], leaf: 20 },
			endpoint: null
		}
	],
	prerendered_routes: new Set([]),
	matchers: async () => {
		return {};
	},
	server_assets: {}
}
})();
export const server = create_server(manifest);