import * as server from '../entries/pages/players/_steamId64_/battle-royale/_page.server.ts.js';

export const index = 12;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/players/_steamId64_/battle-royale/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/players/[steamId64]/battle-royale/+page.server.ts";
export const imports = ["_app/immutable/nodes/12.CjYocKsS.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/bL78JxgM.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/BsPrABtL.js","_app/immutable/chunks/C5IwvfX3.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
