import { t as setArchiveCache } from "../../../chunks/http.js";
import { r as isDbConfigured } from "../../../chunks/db.js";
import { t as getArchiveMeta } from "../../../chunks/catalogs.js";
// src/lib/data/loadscreens.ts
/** Original Flood loadscreen background credits preserved from Old/php/old loadscreens/fm/loadscreen/backgrounds.txt */
var LOADSCREEN_CREDITS = [
	{
		title: "Untitled",
		author: "Decap",
		date: "2015-01-28",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/7.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=383076595"
	},
	{
		title: "I am alone...",
		author: "Dawson",
		date: "Unknown",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/8.jpg",
		sourceUrl: "http://s734.photobucket.com/user/Firearms_136/media/Alone_zpsqkdotmv1.jpg.html"
	},
	{
		title: "Untitled",
		author: "Decap",
		date: "2015-01-28",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/9.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=383076549"
	},
	{
		title: "Untitled",
		author: "Decap",
		date: "2015-01-28",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/10.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=383076579"
	},
	{
		title: "Menace of the Deep",
		author: "Dawson",
		date: "Unknown",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/11.jpg",
		sourceUrl: "http://s734.photobucket.com/user/Firearms_136/media/Terror%20of%20the%20Deep_zpsp237zw5z.jpeg.html"
	},
	{
		title: "Melon Avarice",
		author: "Dawson",
		date: "2015-07-27",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/12.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=488987158"
	},
	{
		title: "Northern Ocean Prowl",
		author: "Dawson",
		date: "2015-07-29",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/4000_screenshots_2015-07-29_00001.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=490232530"
	},
	{
		title: "A Bad Day for S.C.U.B.A. Diving",
		author: "Dawson",
		date: "2015-07-29",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/4000_screenshots_2015-07-29_00003.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=490232440"
	},
	{
		title: "The Sinking",
		author: "Dawson",
		date: "2015-07-29",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/4000_screenshots_2015-07-29_00047.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=490698411"
	},
	{
		title: "Firing Squad",
		author: "Dawson",
		date: "2015-07-29",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/4000_screenshots_2015-06-22_00034.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=490288225"
	},
	{
		title: "Convergence",
		author: "Dawson",
		date: "2015-07-30",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/4000_screenshots_2015-07-29_00053.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=490746629"
	},
	{
		title: "The Pale Sheathbill",
		author: "Dawson",
		date: "2015-10-09",
		legacyImageUrl: "http://loading.devinity.org/beta/backgrounds/4000_screenshots_2015-10-09_00004.jpg",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=532085582"
	},
	{
		title: "Untitled",
		author: "CounterCraftz",
		date: "2016-04-03",
		legacyImageUrl: "http://f.devinity.org/5Hoyi0",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=658896992"
	},
	{
		title: "Untitled",
		author: "CounterCraftz",
		date: "2016-04-03",
		legacyImageUrl: "http://f.devinity.org/uwxIoA",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=658922080"
	},
	{
		title: "Untitled",
		author: "CounterCraftz",
		date: "2016-04-03",
		legacyImageUrl: "http://f.devinity.org/Ke7AtN",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=658960760"
	},
	{
		title: "Untitled",
		author: "CounterCraftz",
		date: "2016-04-04",
		legacyImageUrl: "http://f.devinity.org/cZTy8d",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=659477246"
	},
	{
		title: "Untitled",
		author: "CounterCraftz",
		date: "2016-04-04",
		legacyImageUrl: "http://f.devinity.org/D4XfGU",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=659525266"
	},
	{
		title: "Untitled",
		author: "CounterCraftz",
		date: "2016-04-07",
		legacyImageUrl: "http://f.devinity.org/aawGwV",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=661168700"
	},
	{
		title: "Untitled",
		author: "CounterCraftz",
		date: "2016-04-10",
		legacyImageUrl: "http://f.devinity.org/OvnkIM",
		sourceUrl: "https://steamcommunity.com/sharedfiles/filedetails/?id=663025867"
	}
];
// src/routes/archive/+page.server.ts
var load = async ({ setHeaders }) => {
	const meta = isDbConfigured() ? await getArchiveMeta().catch(() => null) : null;
	if (meta) setArchiveCache(setHeaders);
	return {
		meta,
		loadscreens: LOADSCREEN_CREDITS
	};
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map