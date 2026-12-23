import * as server from '../entries/pages/players/_steamId64_/activity/_page.server.ts.js';

export const index = 11;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/players/_steamId64_/activity/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/players/[steamId64]/activity/+page.server.ts";
export const imports = ["_app/immutable/nodes/11.id1_846h.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/C5IwvfX3.js","_app/immutable/chunks/0CouFP0D.js","_app/immutable/chunks/B9D5yyYa.js","_app/immutable/chunks/CugrJ644.js","_app/immutable/chunks/DOFytxNY.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/CH_gA_L2.js","_app/immutable/chunks/C47M6Yep.js"];
export const stylesheets = [];
export const fonts = [];
