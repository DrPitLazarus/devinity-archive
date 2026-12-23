import { i as redirect } from "../../../chunks/exports.js";
// src/routes/infractions/+page.server.ts
var load = async () => {
	throw redirect(302, "/infractions/history");
};
export { load };

//# sourceMappingURL=_page.server.ts.js.map