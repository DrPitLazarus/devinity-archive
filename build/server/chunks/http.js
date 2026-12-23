import { env } from "node:process";
// src/lib/server/http.ts
/** Only emit public Cache-Control headers in production so dev reloads never serve stale __data.json. */
function setArchiveCache(setHeaders, maxAge = 3600, sMaxAge = 86400) {
	if (env.NODE_ENV === "production") setHeaders({ "Cache-Control": `public, max-age=${maxAge}, s-maxage=${sMaxAge}` });
}
export { setArchiveCache as t };

//# sourceMappingURL=http.js.map