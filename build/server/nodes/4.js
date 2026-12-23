import * as server from '../entries/pages/_page.server.ts.js';

export const index = 4;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/+page.server.ts";
export const imports = ["_app/immutable/nodes/4.DiObV9Rq.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/Dj9jSKbw.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DOFytxNY.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/DX25rtGh.js","_app/immutable/chunks/B55LZA2x.js","_app/immutable/chunks/DF0Z0kVt.js","_app/immutable/chunks/Bor6YLSE.js","_app/immutable/chunks/BfGdwDsi.js","_app/immutable/chunks/Bw_hjCFp.js","_app/immutable/chunks/ODiPLMBm.js","_app/immutable/chunks/BsFRfY1M.js","_app/immutable/chunks/BsiwwAax.js","_app/immutable/chunks/B0yVi8AY.js","_app/immutable/chunks/C5IwvfX3.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
