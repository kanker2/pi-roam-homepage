// The pending tasks of a project: those of every TODO.md in the folder its sessions start in, read as the person. They
// are read again when the window gets the focus: nothing tells the page of a change to a file.

import { appendedPath, type Context, pathBelow, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import type { MachineId } from "@earendil-works/pi-roam/v1/environments";
import { Files, FolderListing } from "@earendil-works/pi-roam/v1/files";
import { useAction, useHeld } from "@earendil-works/pi-roam/v1/web";
import { useNearestDefaults } from "@earendil-works/pi-roam/v1/web/sessions";
import { useEffect, useMemo, useState } from "react";
import { type Task, tasksOf } from "./todo.ts";

/** A task and the TODO.md it is in: its path from the project's folder, and its full one. */
export type FileTask = Task & { readonly file: string; readonly path: string };

/** A project's tasks as its card shows them. */
export type Todo =
	| { readonly kind: "loading" }
	| { readonly kind: "no-folder" }
	| { readonly kind: "unavailable"; readonly why: string | undefined }
	| { readonly kind: "failed"; readonly error: string }
	| {
			readonly kind: "ready";
			readonly tasks: readonly FileTask[];
			/** The files that couldn't be read, or are too large. */
			readonly unread: readonly string[];
			/** The search may have missed a file. */
			readonly partial: boolean;
			/** When the last changed file changed. */
			readonly modified: number | undefined;
	  };

const NAME = "TODO.md";
const NO_READ = [] as const;
const ENTRIES = ["entries"] as const;

/** How many entries a search answers at most (the files plugin's `SEARCH_MAX`). */
const SEARCH_MAX = 20;

/** How many links of a project's folder and of the folders right in it are followed. */
const LINKS_MAX = 20;

/** How many folders right in a project's folder are looked through for links. */
const FOLDERS_MAX = 50;

/** How many entries of a folder a completion answers at most, folders first (the files plugin's `COMPLETE_MAX`). */
const COMPLETE_MAX = 20;

/** What the files of a machine answer here. */
type MachineFiles = NonNullable<ReturnType<typeof useMachineFiles>["files"]>;

/** The TODO.md files a search of `folder` finds, by their paths from it. It never goes into a linked folder. */
async function searched(files: MachineFiles, folder: string, ctx: Context) {
	const found = await files.search({ folder, query: NAME }, ctx);
	const paths = found.files
		.filter(({ path, kind }) => kind === "file" && /(^|\/)TODO\.md$/.test(path) && !/(^|\/)\./.test(path))
		.map(({ path }) => path);
	return { paths, partial: found.partial || paths.length >= SEARCH_MAX };
}

/** What is right in a project's folder: its links and its folders, by name, and whether there may be more. */
type RootEntries = {
	readonly links: readonly string[];
	readonly folders: readonly string[];
	readonly partial: boolean;
};

/** The links to folders right in each of `below`, folders of `folder`: their paths from it, and where they lead. */
async function linksBelow(files: MachineFiles, folder: string, below: readonly string[], ctx: Context) {
	const found = await Promise.all(
		below.slice(0, FOLDERS_MAX).map(async (name) => {
			// One folder that can't be read leaves the others.
			const inside = await files
				.complete({ folder: appendedPath(folder, name) ?? folder, prefix: "" }, ctx)
				.catch(() => ({ entries: [], partial: true }));
			const folders = inside.entries.filter(({ kind }) => kind === "directory");
			return {
				// Only a link says where it leads.
				links: folders.flatMap((entry) =>
					entry.placed === undefined || entry.name.startsWith(".")
						? []
						: [{ link: `${name}/${entry.name}`, target: entry.placed as string }],
				),
				partial: inside.partial || folders.length >= COMPLETE_MAX,
			};
		}),
	);
	return {
		links: found.flatMap(({ links }) => links),
		partial: below.length > FOLDERS_MAX || found.some(({ partial }) => partial),
	};
}

/**
 * The TODO.md files below `folder` and below the folders that links right in it or in its own folders lead to, by their paths from it, the folder's own
 * first. The search leaves out `node_modules` and what git ignores; hidden folders (caches, tools) are left out here.
 * A file reached twice is there once; a link inside a linked folder is not followed, so no loop is possible.
 */
async function todoFiles(files: MachineFiles, folder: string, entries: RootEntries, ctx: Context) {
	const [own, nested] = await Promise.all([
		searched(files, folder, ctx),
		linksBelow(files, folder, entries.folders, ctx),
	]);
	// Each file by its real path; one below the folder itself is the search's own.
	const linked = new Map<string, string>();
	const links = [...entries.links.map((link) => ({ link, target: undefined })), ...nested.links];
	let partial = own.partial || entries.partial || nested.partial || links.length > LINKS_MAX;
	if (links.length > 0) {
		const root = await files.folder({ path: folder }, ctx);
		const followed = await Promise.all(
			links.slice(0, LINKS_MAX).map(async ({ link, target: known }) => {
				// Refused for a link to a file, to nowhere or to where the person may not read.
				const target =
					known ??
					(await files.folder({ path: appendedPath(folder, link) ?? folder }, ctx).catch(() => undefined));
				if (target === undefined || pathBelow(root, target) !== undefined) return undefined;
				const found = await searched(files, target, ctx).catch(() => ({ paths: [], partial: true }));
				return { link, target, ...found };
			}),
		);
		for (const each of followed) {
			if (each === undefined) continue;
			partial ||= each.partial;
			for (const path of each.paths) {
				const real = appendedPath(each.target, path) ?? path;
				if (pathBelow(root, real) === undefined && !linked.has(real)) linked.set(real, `${each.link}/${path}`);
			}
		}
	}
	const first = own.paths.find((path) => !path.includes("/")) ?? NAME;
	const below = [...own.paths.filter((path) => path.includes("/")), ...linked.values()].sort();
	return { paths: [first, ...below], partial };
}

/** What `file`, a path from `folder`, holds: its tasks and when it changed; nothing when it is gone. */
async function readTodo(files: MachineFiles, folder: string, file: string, ctx: Context) {
	const at = file.lastIndexOf("/");
	const parent = at === -1 ? folder : (appendedPath(folder, file.slice(0, at)) ?? folder);
	const found = await files.entry({ folder: parent, name: file.slice(at + 1) }, ctx);
	if (found.kind === "absent") return undefined;
	const path = appendedPath(folder, file) ?? found.entry.path;
	const content = await files.read({ path }, ctx);
	const tasks = content.kind === "text" ? tasksOf(content.text).map((task) => ({ ...task, file, path })) : undefined;
	return { file, tasks, modified: found.entry.modified as number };
}

/** The tasks of project `project`. */
export function useTodo(project: WorkspaceId): Todo {
	const nearest = useNearestDefaults(project);
	const location = nearest.kind === "ready" ? nearest.defaults?.location : undefined;
	const { machine, folder } = location?.kind === "folder" ? location.location : {};
	const { hold, files } = useMachineFiles(project, machine);
	const { overlap } = useAction(files);
	const [read, setRead] = useState<Todo>({ kind: "loading" });
	const focused = useFocusCount();
	const entries = useEntriesIn(project, machine, folder, focused);
	// biome-ignore lint/correctness/useExhaustiveDependencies: `focused` asks for another read.
	useEffect(() => {
		if (files === undefined || folder === undefined) return;
		let current = true;
		void overlap(async (ctx): Promise<Todo> => {
			const { paths, partial } = await todoFiles(files, folder, entries, ctx);
			const read = await Promise.all(
				// One file that fails leaves the others.
				paths.map((file) =>
					readTodo(files, folder, file, ctx).catch(() => ({ file, tasks: undefined, modified: undefined })),
				),
			);
			// The last changed file first, and in each its last task first.
			const there = read.filter((each) => each !== undefined).sort((a, b) => (b.modified ?? 0) - (a.modified ?? 0));
			const times = there.flatMap(({ modified }) => modified ?? []);
			return {
				kind: "ready",
				tasks: there.flatMap(({ tasks }) => tasks?.toReversed() ?? []),
				unread: there.flatMap(({ file, tasks }) => (tasks === undefined ? [file] : [])),
				partial,
				modified: times.length === 0 ? undefined : Math.max(...times),
			};
		}).then((result) => {
			if (current) setRead(result.kind === "done" ? result.value : result);
		});
		return () => {
			current = false;
		};
	}, [files, folder, entries, overlap, focused]);
	if (nearest.kind !== "ready") return nearest;
	if (folder === undefined) return { kind: "no-folder" };
	return hold.kind === "ready" ? read : hold;
}

/** The files of `machine` as the person reaches them from `project`. */
function useMachineFiles(project: WorkspaceId, machine: MachineId | undefined) {
	const hold = useHeld(Files, machine === undefined ? undefined : { workspace: project, machine }, NO_READ);
	return { hold, files: hold.kind === "ready" ? hold.held.plain : undefined };
}

/** The links and folders right in `path`, read again as `focused` grows: none until they are known, or when they can't be read. */
function useEntriesIn(
	workspace: WorkspaceId,
	machine: MachineId | undefined,
	path: string | undefined,
	focused: number,
): RootEntries {
	const params =
		machine === undefined || path === undefined
			? undefined
			: { workspace, machine, path, folders: false, hidden: false, screen: "projects-home" };
	const hold = useHeld(FolderListing, params, ENTRIES);
	const listing = hold.kind === "ready" ? hold.held.plain : undefined;
	const { overlap } = useAction(listing);
	useEffect(() => {
		if (focused > 0 && listing !== undefined) void overlap((ctx) => listing.refresh({}, ctx));
	}, [focused, listing, overlap]);
	const entries = hold.kind === "ready" ? hold.held.data.entries : undefined;
	return useMemo(
		() => ({
			links: entries?.rows.filter(({ kind }) => kind === "symlink").map(({ name }) => name) ?? [],
			folders:
				entries?.rows
					.filter(({ kind, name }) => kind === "directory" && name !== "node_modules" && !name.startsWith("."))
					.map(({ name }) => name) ?? [],
			partial: entries?.moreAfter ?? false,
		}),
		[entries],
	);
}

/** How many times the window got the focus. */
function useFocusCount(): number {
	const [count, setCount] = useState(0);
	useEffect(() => {
		const focus = () => setCount((before) => before + 1);
		window.addEventListener("focus", focus);
		return () => window.removeEventListener("focus", focus);
	}, []);
	return count;
}
