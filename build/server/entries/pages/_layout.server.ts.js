import { r as isDbConfigured } from "../../chunks/db.js";
import { i as isSteamApiEnabled } from "../../chunks/steam.js";
import { i as SNAPSHOT_DATE_LABEL } from "../../chunks/constants.js";
// src/routes/+layout.server.ts
var load = async () => {
	return {
		dbConfigured: isDbConfigured(),
		steamApiEnabled: isSteamApiEnabled(),
		snapshotDateLabel: SNAPSHOT_DATE_LABEL
	};
};
export { load };

//# sourceMappingURL=_layout.server.ts.js.map