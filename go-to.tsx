// The app, and what it does with a target. The home shows none, but a move that names no app stays in the app it was
// made in: a session picked from the home in the command menu (Go to) comes here. It goes to Coding, in place. Switch
// app keeps the target shown too, and there the home is what the person asked for. Every target mounts the app anew, so
// what was shown before is kept by the page.
//
// Coding handles its Open Inbox only while it is drawn: not on the home, nor on the Settings opened from it. There the
// page handles it.

import { CodingApp } from "@earendil-works/pi-roam/v1/coding";
import {
	type AppProps,
	type Command,
	homePath,
	navigate,
	useCommand,
	useLinks,
	usePageSlot,
} from "@earendil-works/pi-roam/v1/web";
import { targetKey, useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { useLayoutEffect } from "react";
import { ProjectsHomeApp } from "./contract.ts";
import { ProjectsHome } from "./home.tsx";
import { projectsHomeWeb } from "./web-plugin.ts";

/** The target (`targetKey`) the page showed last outside the home; none once it is at `/`. */
const ShownElsewhere = projectsHomeWeb.pageSlot<string | undefined>("shown-elsewhere", { initial: undefined });

/** Keeps `ShownElsewhere`, for the page's life. */
export function ShownElsewhereHold() {
	const route = useRoute();
	const [, setShown] = usePageSlot(ShownElsewhere);
	useLayoutEffect(() => {
		// An arrival address isn't resolved yet.
		if (route.kind === "at") return;
		if (route.kind !== "target") setShown(undefined);
		else if (route.face.kind !== "app" || route.face.app !== ProjectsHomeApp) setShown(targetKey(route.target));
	}, [route, setShown]);
	return null;
}

/** Coding's command, which it does not export (a handler needs only its id), and its piece for the Inbox. */
const OpenInbox = { id: "pi.coding.open-inbox" } as Command;
const INBOX = "~inbox";

/** Opens the Inbox where Coding is not drawn: a handler of its own is nearer than the page's, and wins. */
export function OpenInboxHold() {
	const route = useRoute();
	const shown = "piece" in route && route.piece[0] === INBOX;
	useCommand(OpenInbox, shown ? undefined : () => navigate(homePath([INBOX], CodingApp)));
	return null;
}

/** The app (see the file's head). */
export function HomeApp({ focus }: Pick<AppProps, "focus">) {
	const links = useLinks();
	const [shown] = usePageSlot(ShownElsewhere);
	const leaves = focus !== null && targetKey(focus) !== shown;
	useLayoutEffect(() => {
		if (leaves) links.replace(focus, { kind: "app", app: CodingApp });
	}, [leaves, focus, links]);
	return leaves ? null : <ProjectsHome />;
}
