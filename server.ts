// The server registers the lists the page names.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { serveSelections } from "@earendil-works/pi-roam/v1/server";
import { AllProjects, SessionsHere } from "./contract.ts";

export default defineFacet((host) => {
	serveSelections(host, [AllProjects, SessionsHere]);
});
