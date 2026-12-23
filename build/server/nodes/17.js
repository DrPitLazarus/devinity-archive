import * as server from '../entries/pages/songs/_page.server.ts.js';

export const index = 17;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/songs/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/songs/+page.server.ts";
export const imports = ["_app/immutable/nodes/17.CAKsAixz.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/ODiPLMBm.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/BCD7MfJ-.js","_app/immutable/chunks/DZkKE2iv.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
