// The home on page stand-ins: the order of the cards, the sessions and the tasks of one, and where its links go.

import assert from "node:assert/strict";
import { afterEach, beforeEach, it } from "node:test";
import {
	type ArchivedRow,
	allow,
	constant,
	BACKGROUND_CONTEXT as context,
	defineFacet,
	type EpochMs,
	type FolderPath,
	PI_WORKSPACE,
} from "@earendil-works/pi-roam/v1";
import { CodingApp, Project } from "@earendil-works/pi-roam/v1/coding";
import { ThisDevice } from "@earendil-works/pi-roam/v1/environments";
import { Files, FolderEntryOrder, FolderListing } from "@earendil-works/pi-roam/v1/files";
import {
	ReadAt,
	type SessionDefaults,
	SessionDefaultsKind,
	SessionWorkspace,
} from "@earendil-works/pi-roam/v1/sessions";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import {
	type PageStandIns,
	pageStandIns,
	standIn,
	standInRows,
	standInValue,
} from "@earendil-works/pi-roam/v1/testing/page";
import {
	AddThing,
	appView,
	command,
	componentOf,
	FolderIcon,
	PageView,
	slotOf,
	useLinks,
	usePageView,
} from "@earendil-works/pi-roam/v1/web";
import { Composer } from "@earendil-works/pi-roam/v1/web/transcript";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { AllProjects, ProjectsHomeApp, SessionsHere } from "../contract.ts";
import { OpenInboxHold, ShownElsewhereHold } from "../go-to.tsx";
import { solvePrompt, WaitingPrompt } from "../prompt.tsx";
import web from "../web.tsx";

const pi = ids.workspace("pi");
const old = ids.workspace("old");
const recent = ids.workspace("recent");
const loose = ids.workspace("loose");
const inOld = ids.workspace("in-old");
const inRecent = ids.workspace("in-recent");
const empty = ids.workspace("empty");
const machine = ids.thing("device", ThisDevice);

/** The files with tasks, by path, and when each changed: `old` was touched before `recent`, its files changed after. */
const TODOS = new Map([
	["/p/old/TODO.md", { modified: 300, text: "- [ ] Una\n- [ ] Dos" }],
	["/p/old/enlace/sub/TODO.md", { modified: 350, text: "- [ ] Enlazada" }],
	["/p/old/docs/lib/TODO.md", { modified: 320, text: "- [ ] Anidada" }],
	["/p/old/docs/red/TODO.md", { modified: 400, text: "- [ ] **Tres**\n  detalle" }],
]);

/** What a search finds below `/p/old`: also what is no TODO.md, or is in a hidden folder. */
const FOUND = [
	"docs/red/TODO.md",
	"TODO.md",
	".cache/x/TODO.md",
	"docs/mi-todo.md",
	"docs/todo.md",
	"docs/TODO.txt",
	"gone/TODO.md",
];

/**
 * The links right in `/p/old` and where they lead: a folder outside, the same one again, one that holds the project (a
 * loop), one inside it, and a file.
 */
const LINKS = new Map([
	["enlace", "/x/fuera"],
	["enlace-2", "/x/fuera"],
	["bucle", "/p"],
	["dentro", "/p/old/docs"],
	["fichero", undefined],
]);

/** What is right in `/p/old/docs`: a folder, and links to a folder outside, to one inside the project and to a file. */
const IN_DOCS = [
	{ name: "red", kind: "directory" },
	{ name: "lib", kind: "directory", placed: "/x/lib" },
	{ name: "otra-vez", kind: "directory", placed: "/p/old/docs/red" },
	{ name: "nota", kind: "file", placed: "/x/nota.md" },
];

/** What a search finds below each folder. */
const SEARCHES = new Map([
	["/p/old", FOUND],
	["/x/fuera", ["sub/TODO.md"]],
	["/x/lib", ["TODO.md"]],
	["/p", ["old/TODO.md", "old/docs/red/TODO.md"]],
]);

const links = standInRows(
	"links",
	FolderEntryOrder,
	[...LINKS.keys(), "docs", "node_modules"].map((name) => ({
		name,
		path: `/p/old/${name}`,
		kind: LINKS.has(name) ? ("symlink" as const) : ("directory" as const),
		size: 1,
		modified: 1 as EpochMs,
		bucket: LINKS.has(name) ? 1 : 0,
	})),
);
const noLinks = standInRows("no-links", FolderEntryOrder, []);

/** The methods of \`Files\` the home never calls: a stand-in needs every one. */
const UNUSED = [...["refresh", "makeFolder", "nearestFolder", "info"], ...["download", "page", "upload", "attach"]];

function Page() {
	const links = useLinks();
	const session = { kind: "workspace", workspace: inOld } as const;
	return (
		<>
			<ShownElsewhereHold />
			<OpenInboxHold />
			<button onClick={() => links.open(session)} type="button">
				go to
			</button>
			<button onClick={() => links.open(session, { kind: "app", app: ProjectsHomeApp })} type="button">
				switch app
			</button>
			<PageView current page={usePageView()} />
		</>
	);
}

/** Coding, as far as the home needs it: an app that draws a session. */
const coding = defineFacet((_host, self) => {
	command(self, { id: "pi.coding.open-inbox" as never, title: "Open Inbox" as never, keys: ["mod+i"] });
	appView(self, {
		id: CodingApp,
		title: "Coding" as never,
		icon: FolderIcon,
		component: () => <p>drawn by Coding</p>,
		route: {
			parse: (piece: readonly string[]) => ({ value: piece, inner: [] }),
			format: (piece: readonly string[]) => piece,
		} as never,
	});
});

/** A project in `/p/<name>`, last touched at `touchedAt`. */
const project = (workspace: typeof pi, name: string, touchedAt: number, children: object[] = []) => ({
	workspace,
	kind: Project.name,
	name,
	facts: { touchedAt: touchedAt as EpochMs },
	things: [
		{
			thing: ids.thing(`defaults-${name}`, SessionDefaultsKind),
			kind: SessionDefaultsKind.name,
			name,
			ticks: ["read"],
		},
	],
	children: children as [],
});

/** Pi's add sheet, as the test plays it: it says what it opened on, and its press makes `old`. */
function FakeAdd({ start, onAdded }: { start?: { kind: string }; onAdded: (added: never) => void }) {
	return (
		<button onClick={() => onAdded({ kind: "workspace", workspace: old } as never)} type="button">
			{`make ${start?.kind}`}
		</button>
	);
}

let page: PageStandIns;
beforeEach(async () => {
	page = await pageStandIns(
		{
			tree: {
				workspace: pi,
				kind: ids.kind("pi.things.pi"),
				name: "Root",
				makes: [Project.name],
				children: [
					{ workspace: loose, kind: SessionWorkspace.name, name: "Suelta" },
					project(recent, "recent", 200, [
						{ workspace: inRecent, kind: SessionWorkspace.name, name: "Otra", facts: { attention: "needs-you" } },
					]),
					project(empty, "empty", 500),
					project(old, "old", 100, [{ workspace: inOld, kind: SessionWorkspace.name, name: "Dentro" }]),
				],
			},
			selections: [
				{ selection: AllProjects, workspace: PI_WORKSPACE, rows: [empty, recent, old] },
				{ selection: SessionsHere, workspace: pi, rows: [loose] },
				{ selection: SessionsHere, workspace: old, rows: [inOld] },
				{ selection: SessionsHere, workspace: recent, rows: [inRecent] },
				{ selection: SessionsHere, workspace: empty, rows: [] },
			],
			serve: [
				standIn(SessionDefaultsKind, ({ thing, self }) => ({
					defaults: () =>
						standInValue<SessionDefaults>({
							model: null,
							location: {
								kind: "folder",
								location: {
									machine,
									folder: (thing === ids.thing("defaults-old", SessionDefaultsKind)
										? "/p/old"
										: "/p/recent") as FolderPath,
								},
							},
							shared: true,
							opensWith: null,
						}).watch(self),
					setFields: async () => assert.fail("the home changes no defaults"),
				})),
				links,
				noLinks,
				{
					serve: (host) =>
						host.serve(
							FolderListing,
							({ path }, _principal, _admitted, self) => ({
								entries: (path === "/p/old" ? links : noLinks).list(self, "entries", { first: 200 }).value,
								status: standInValue({ kind: "read" as const, count: 0 }).watch(self),
								more: async () => null,
								refresh: async () => null,
							}),
							{ admit: () => constant(allow({ access: "use" })) },
						),
				},
				// Only `old` has a TODO.md.
				{
					serve: (host) =>
						host.serve(
							Files,
							(_params, _principal, _admitted, self) =>
								({
									...Object.fromEntries(UNUSED.map((method) => [method, async () => assert.fail(method)])),
									home: standInValue({ kind: "failed", details: "unused" }).watch(self),
									access: standInValue({ kind: "use" }).watch(self),
									search: async ({ folder }: { folder: string }) => ({
										files: (SEARCHES.get(folder) ?? []).map((path) => ({
											path,
											kind: "file",
											score: 1,
										})),
										partial: false,
									}),
									complete: async ({ folder }: { folder: string }) => {
										assert.equal(folder, "/p/old/docs");
										return { folder, entries: IN_DOCS, partial: false };
									},
									folder: async ({ path }: { path: string }) => {
										const link = path.startsWith("/p/old/") ? path.slice("/p/old/".length) : undefined;
										return link === undefined
											? path
											: (LINKS.get(link) ?? Promise.reject(new Error("no folder")));
									},
									entry: async ({ folder, name }: { folder: string; name: string }) => {
										const path = `${folder}/${name}`;
										const file = TODOS.get(path);
										if (file === undefined) return { kind: "absent" };
										return {
											kind: "present",
											entry: { name, path, kind: "file", size: 9, modified: file.modified },
										};
									},
									read: async ({ path }: { path: string }) => ({
										kind: "text",
										text: TODOS.get(path)?.text ?? assert.fail(path),
										size: 9,
									}),
								}) as never,
							{ admit: () => constant(allow({ access: "use" })) },
						),
				},
			],
			components: [componentOf(AddThing, FakeAdd, { replaces: true })],
			builtIns: ["things", "transcript", "mentions", "preferences", "sessions"],
			facets: [
				{ name: "karce.homepage", facet: web },
				{ name: "test.coding", facet: coding },
			],
			address: `/?app=${ProjectsHomeApp}`,
		},
		context,
	);
	page.render(<Page />);
});
afterEach(() => page.close(context));

const cards = () => [...document.querySelectorAll<HTMLElement>("[data-projects-card]")];
const names = () => cards().map((card) => card.querySelector("h2")?.textContent);

it("shows the sessions in no project first, then the last edited project, and none that is inactive", async () => {
	await waitFor(() => assert.deepEqual(names(), ["No project", "old", "recent"]));
	assert.deepEqual(page.errors, []);
});

it("shows the projects with no pending session and no tasks in Inactive", async () => {
	const inactive = await page.screen.findByRole("button", { name: "Inactive 1" });
	await waitFor(() => assert.deepEqual(names(), ["No project", "old", "recent"]));
	await page.user.click(inactive);
	assert.deepEqual(names(), ["No project", "old", "recent", "empty"]);
	assert.ok(
		inactive.compareDocumentPosition(cards()[3] as HTMLElement) & Node.DOCUMENT_POSITION_FOLLOWING,
		"below its button",
	);
	// A session that needs nothing from the person keeps no project active; one that runs does.
	page.behavior.setFacts(inRecent, { attention: "none" });
	await page.screen.findByRole("button", { name: "Inactive 2" });
	page.behavior.setFacts(inRecent, { attention: "working" });
	await page.screen.findByRole("button", { name: "Inactive 1" });
	await page.user.click(inactive);
	assert.deepEqual(names(), ["No project", "old", "recent"]);
	assert.deepEqual(page.errors, []);
});

it("lists the archived projects, not the sessions, each with Restore", async () => {
	const archived = (name: string, kind: ArchivedRow["kind"]): ArchivedRow => ({
		workspace: ids.workspace(name),
		kind,
		name,
		parent: pi,
		archivedAt: 50 as EpochMs,
	});
	const fold = await page.screen.findByRole("button", { name: "Archived" });
	await page.user.click(fold);
	await page.screen.findByText("No archived projects.");
	page.behavior.setArchived(pi, [archived("gone", Project.name), archived("chat", SessionWorkspace.name)]);
	await page.screen.findByText("gone");
	assert.ok(page.screen.queryByText("chat") === null);
	await page.user.click(await page.screen.findByRole("button", { name: "Restore gone" }));
	await waitFor(() => {
		const call = page.log.calls.find(({ method }) => method === "archiveWorkspace");
		assert.deepEqual(call?.args, { workspace: ids.workspace("gone"), archived: false });
	});
	assert.deepEqual(page.errors, []);
});

it("folds each list, shows tasks only where there are some, and links a new session to the project in Coding", async () => {
	await waitFor(() => assert.equal(names()[1], "old"));
	const card = within(cards()[1] as HTMLElement);
	await page.user.click(await card.findByRole("button", { name: "TODOs 5" }));
	card.getByText("Una");
	await page.user.click(card.getByRole("button", { name: "Sessions 1" }));
	// Only a task of a file below the folder names its file.
	assert.deepEqual(
		[...document.querySelectorAll("summary")].map((row) => row.textContent),
		["Tresdocs/red/TODO.md", "Enlazadaenlace/sub/TODO.md", "Anidadadocs/lib/TODO.md", "Dos", "Una"],
	);
	const session = card.getByRole("link", { name: /Dentro/ });
	assert.ok(session.compareDocumentPosition(card.getByText("Una")) & Node.DOCUMENT_POSITION_FOLLOWING);
	await page.user.click(card.getByRole("button", { name: "TODOs 5" }));
	assert.ok(card.queryByText("Una") === null);
	const href = card.getByRole("link", { name: "New session in old" }).getAttribute("href") ?? "";
	assert.match(href, new RegExp(`~new/${old}.*app=pi\\.coding\\.app`));
	// Pi has no view of its own: a link to it alone would open its Settings.
	const none = within(cards()[0] as HTMLElement).getByRole("link", { name: "New session in No project" });
	assert.match(none.getAttribute("href") ?? "", new RegExp(`~new/${pi}.*app=pi\\.coding\\.app`));
	const other = within(cards()[2] as HTMLElement);
	other.getByRole("button", { name: "Sessions 1" });
	assert.ok(other.queryByRole("button", { name: /TODOs/ }) === null);
	assert.deepEqual(page.errors, []);
});

it("makes a project in Pi's form, then opens its new session in Coding", async () => {
	await page.user.click(await page.screen.findByRole("button", { name: "New project" }));
	await page.user.click(await page.screen.findByRole("button", { name: `make ${Project.name}` }));
	await waitFor(() => assert.match(location.href, new RegExp(`~new/${old}.*app=pi\\.coding\\.app`)));
});

it("opens Pi's settings with the gear", async () => {
	await page.user.click(await page.screen.findByRole("button", { name: "Settings" }));
	await waitFor(() => assert.match(location.pathname, /\/settings$/));
	assert.ok(location.pathname.includes(pi), location.href);
});

it("sends a session picked from the home to Coding, in place", async () => {
	await page.screen.findByRole("heading", { name: "Projects" });
	await page.user.click(page.screen.getByRole("button", { name: "go to" }));
	await page.screen.findByText("drawn by Coding");
	assert.match(location.href, new RegExp(`${inOld}\\?app=pi\\.coding\\.app`));
	page.back();
	await page.screen.findByRole("heading", { name: "Projects" });
	assert.deepEqual(page.errors, []);
});

it("shows the home over a session when the person switches to it", async () => {
	await page.user.click(await page.screen.findByRole("button", { name: "go to" }));
	await page.screen.findByText("drawn by Coding");
	await page.user.click(page.screen.getByRole("button", { name: "switch app" }));
	await page.screen.findByRole("heading", { name: "Projects" });
	assert.match(location.href, new RegExp(`${inOld}\\?app=karce\\.homepage\\.app`));
});

for (const from of ["home", "Settings"] as const)
	it(`opens the Inbox in Coding with its shortcut from ${from}`, async () => {
		const gear = await page.screen.findByRole("button", { name: "Settings" });
		if (from === "Settings") {
			await page.user.click(gear);
			await waitFor(() => assert.match(location.pathname, /\/settings$/));
		}
		await page.user.keyboard("{Control>}i{/Control}");
		await waitFor(() => assert.match(location.href, /~inbox\?app=pi\.coding\.app$/));
		await page.screen.findByText("drawn by Coding");
	});

it("offers no new project to who may not make one", async () => {
	page.behavior.setMakes(pi, []);
	await waitFor(() => assert.equal(names().length, 3));
	await waitFor(() => assert.ok(page.screen.queryByRole("button", { name: "New project" }) === null));
});

it("marks a project while one of its sessions runs", async () => {
	const marked = () => cards().map((card) => card.querySelector('[data-session-mark="working"]') !== null);
	await waitFor(() => assert.equal(names()[1], "old"));
	assert.deepEqual(marked(), [false, false, false]);
	page.behavior.setFacts(inOld, { attention: "working" });
	await waitFor(() => assert.deepEqual(marked(), [false, true, false]));
	page.behavior.setFacts(inOld, { attention: "none" });
	await waitFor(() => assert.deepEqual(marked(), [false, false, false]));
});

it("marks a project with an answer not seen yet, once none of its sessions runs", async () => {
	const mark = () =>
		cards()[1]
			?.querySelector("h2")
			?.parentElement?.querySelector("[data-session-mark]")
			?.getAttribute("data-session-mark");
	await waitFor(() => assert.equal(names()[1], "old"));
	page.behavior.setMark(inOld, ReadAt.name, 10);
	page.behavior.setFacts(inOld, { attention: "working", summary: { answeredAt: 20 } });
	await waitFor(() => assert.equal(mark(), "working"));
	page.behavior.setFacts(inOld, { attention: "none", summary: { answeredAt: 20 } });
	await waitFor(() => assert.equal(mark(), "unread"));
	// Opening the session reads it.
	page.behavior.setMark(inOld, ReadAt.name, 30);
	await waitFor(() => assert.equal(mark(), undefined));
});

it("opens a new session with the prompt of a held task, not of a pressed or scrolled one", async () => {
	await waitFor(() => assert.equal(names()[1], "old"));
	await page.user.click(await within(cards()[1] as HTMLElement).findByRole("button", { name: "TODOs 5" }));
	const row = page.screen.getByText("Tres").closest("summary") as HTMLElement;
	// The page's window has no pointer events with a place: a mouse event stands in.
	const pointer = (type: string, clientY: number) =>
		fireEvent(row, Object.assign(new MouseEvent(type, { bubbles: true, clientY }), { isPrimary: true }));
	const start = location.href;
	pointer("pointerdown", 0);
	pointer("pointermove", 40);
	await new Promise((resolve) => setTimeout(resolve, 700));
	assert.equal(location.href, start);
	pointer("pointerdown", 0);
	await waitFor(() => assert.match(location.href, new RegExp(`~new/${old}.*app=pi\\.coding\\.app`)), {
		timeout: 2000,
	});
	page.render(
		<Composer draft="start/test" send={async () => assert.fail("nothing is sent")} where={{ workspace: old }} />,
	);
	const field = () => document.querySelector("[contenteditable]")?.textContent ?? "";
	await waitFor(() => assert.match(field(), /Solve this task from \/p\/old\/docs\/red\/TODO\.md/));
	assert.match(field(), /- \[ \] \*\*Tres\*\*\s*detalle/);
	assert.match(field(), /delete its entry/);
	assert.match(field(), /ask me for any information/);
	assert.equal(field().split("Solve this task").length, 2);
	// Drafts of before had one prompt after another; the next one takes their place, and the person's words stay.
	const waiting = slotOf(page.host, WaitingPrompt, old);
	const texts = { solveStart: "Solve this task from", solveSteps: "Then.", solveEnd: "tell me what is left." };
	const earlier = (task: string) =>
		`Solve this task from /x:\n\n${task}\n\nIf you can't finish it, keep the entry and tell me what is left.`;
	waiting.set(`Mis palabras\n${earlier("Cuatro")}\n${earlier("Cinco")}`);
	await waitFor(() => assert.match(field(), /Mis palabras.*Cuatro.*Cinco/s));
	assert.doesNotMatch(field(), /Tres/);
	waiting.set(solvePrompt((key) => texts[key], "/x", "- [ ] Seis"));
	await waitFor(() => assert.match(field(), /Mis palabras.*Seis/s));
	assert.doesNotMatch(field(), /Tres|Cuatro|Cinco/);
	assert.equal(field().split("Solve this task").length, 2);
});
