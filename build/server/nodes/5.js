import * as server from '../entries/pages/archive/_page.server.ts.js';

export const index = 5;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/archive/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/archive/+page.server.ts";
export const imports = ["_app/immutable/nodes/5.Cy6zJ2N6.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/BsFRfY1M.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/BCD7MfJ-.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
