import * as server from '../entries/pages/weapons/_page.server.ts.js';

export const index = 20;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/weapons/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/weapons/+page.server.ts";
export const imports = ["_app/immutable/nodes/20.DHKWPaK3.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/Bor6YLSE.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/Du-29D6r.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
