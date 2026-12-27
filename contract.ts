// The app and the lists it shows. Data only: the server and the page import it.

import { Project } from "@earendil-works/pi-roam/v1/coding";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { projectsHomePlugin } from "./plugin.ts";

/** The projects home, a global app. */
export const ProjectsHomeApp = projectsHomePlugin.app("app");

/** Every project below a workspace. An archived one is in no list. */
export const AllProjects = projectsHomePlugin.selection("projects", {
	kinds: [Project],
	depth: "below",
	sort: [{ by: "touchedAt", dir: "desc" }],
});

/** The sessions right in a workspace, the newest activity first. */
export const SessionsHere = projectsHomePlugin.selection("sessions", {
	kinds: [SessionWorkspace],
	depth: "here",
	sort: [{ by: "touchedAt", dir: "desc" }],
});
