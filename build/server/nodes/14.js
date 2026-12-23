import * as server from '../entries/pages/props/_page.server.ts.js';

export const index = 14;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/props/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/props/+page.server.ts";
export const imports = ["_app/immutable/nodes/14.CnL4Xa5I.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/DF0Z0kVt.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/DLAsup5w.js","_app/immutable/chunks/Dc_6kUW3.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
