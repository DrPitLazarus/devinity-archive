import * as server from '../entries/pages/infractions/history/_page.server.ts.js';

export const index = 8;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/infractions/history/_page.svelte.js')).default;
export { server };
export const server_id = "src/routes/infractions/history/+page.server.ts";
export const imports = ["_app/immutable/nodes/8.NVfB1Fo-.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/Dj9jSKbw.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/DOFytxNY.js","_app/immutable/chunks/CugrJ644.js","_app/immutable/chunks/CH_gA_L2.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/B9D5yyYa.js"];
export const stylesheets = [];
export const fonts = [];
