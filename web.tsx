// The app, its part in the composer and its texts on the page.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { appView, FolderIcon, pageHold } from "@earendil-works/pi-roam/v1/web";
import { composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { ProjectsHomeApp } from "./contract.ts";
import { HomeApp, OpenInboxHold, ShownElsewhereHold } from "./go-to.tsx";
import { messages } from "./messages.ts";
import { projectsHomePlugin } from "./plugin.ts";
import { PromptPart } from "./prompt.tsx";

export default defineFacet((_host, self) => {
	appView(self, { id: ProjectsHomeApp, title: messages.message("app"), icon: FolderIcon, component: HomeApp });
	pageHold(self, ShownElsewhereHold);
	pageHold(self, OpenInboxHold);
	composerPart(self, { slot: "below", part: projectsHomePlugin.id("prompt"), component: PromptPart });
	self.contribute(Translations, messages.translations);
});
