import * as server from '../entries/pages/stats/_page.server.ts.js';

export const index = 19;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/stats/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/stats/+page.server.ts";
export const imports = ["_app/immutable/nodes/19.Dz_SVn8Z.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/B55LZA2x.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/C5IwvfX3.js","_app/immutable/chunks/0CouFP0D.js","_app/immutable/chunks/B9D5yyYa.js","_app/immutable/chunks/Dc_6kUW3.js","_app/immutable/chunks/DZkKE2iv.js"];
export const stylesheets = [];
export const fonts = [];
