import * as server from '../entries/pages/_layout.server.ts.js';

export const index = 0;
let component_cache;
export const component = async () => component_cache ??= (await import('../entries/pages/_layout.svelte.js')).default;
export { server };
export const server_id = "src/routes/+layout.server.ts";
export const imports = ["_app/immutable/nodes/0.eYuGiDcl.js","_app/immutable/chunks/CPj2BKSI.js","_app/immutable/chunks/CH_gA_L2.js","_app/immutable/chunks/DOFytxNY.js","_app/immutable/entry/payload.DSmR2FwN.js","_app/immutable/chunks/C47M6Yep.js","_app/immutable/chunks/DLAsup5w.js","_app/immutable/chunks/Dj9jSKbw.js","_app/immutable/chunks/BsiwwAax.js","_app/immutable/chunks/Du-29D6r.js"];
export const stylesheets = ["_app/immutable/assets/0.DYNWZoL2.css"];
export const fonts = [];
