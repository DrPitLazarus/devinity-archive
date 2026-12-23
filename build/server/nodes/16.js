import * as server from '../entries/pages/rounds/_id_/_page.server.ts.js';

export const index = 16;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/rounds/_id_/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/rounds/[id]/+page.server.ts";
export const imports = ["_app/immutable/nodes/16.BjhVSDKb.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/WFjicwJY.js","_app/immutable/chunks/qKJvpxYC.js","_app/immutable/chunks/Du-29D6r.js","_app/immutable/chunks/DZkKE2iv.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
