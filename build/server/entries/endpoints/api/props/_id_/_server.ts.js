import { r as json, t as error } from "../../../../../chunks/exports.js";
import { n as getPropHistory } from "../../../../../chunks/catalogs.js";
// src/routes/api/props/[id]/+server.ts
var GET = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id < 1 || id > 300) throw error(400, "Invalid prop ID");
	const data = await getPropHistory(id);
	if (!data) throw error(404, "Prop not found");
	return json(data, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
};
export { GET };

//# sourceMappingURL=_server.ts.js.map