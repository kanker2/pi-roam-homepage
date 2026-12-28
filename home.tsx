// The projects home: the sessions in no project first, then every project, the last edited first. A card opens on its
// sessions and on the tasks of its TODO.md files.

import { Button, ButtonLink, Heading, IconButton, Text } from "@earendil-works/elanor-react";
import { mayMake, PI_WORKSPACE, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { CodingApp, Project as ProjectKind } from "@earendil-works/pi-roam/v1/coding";
import {
	AddIcon,
	AddThing,
	ChevronRightIcon,
	ErrorLine,
	SettingsIcon,
	slotOf,
	useAction,
	useHost,
	useLinks,
	useMessages,
	useSelection,
	useWorkspace,
} from "@earendil-works/pi-roam/v1/web";
import { markOf, reasonOf, SessionMark, TimeAgo } from "@earendil-works/pi-roam/v1/web/sessions";
import { type ReactNode, useCallback, useEffect, useId, useState } from "react";
import { AllProjects, SessionsHere } from "./contract.ts";
import styles from "./home.module.css";
import { messages } from "./messages.ts";
import { byLastEdited, type Edited } from "./order.ts";
import { solvePrompt, WaitingPrompt } from "./prompt.tsx";
import { useHold } from "./use-hold.ts";
import { type FileTask, type Todo, useTodo } from "./use-todo.ts";

/** How many rows a list shows before the person asks for the rest. */
const FIRST = 5;

const HERE = ["info", "makes"] as const;

// Coding draws the sessions and the start screen: a link that names no app stays in this one.
const IN_CODING = { kind: "app", app: CodingApp } as const;

/**
 * Coding's start screen for a new session at `place` (its piece `~new/<place>`). A link to the place alone shows its
 * view instead, and Pi ("No project") has none: that opens its Settings.
 */
const newSessionAt = (place: WorkspaceId) => ({ ...IN_CODING, piece: ["~new", place] });

type OnEdited = (project: WorkspaceId, edited: Edited) => void;

/** The app (see the file's head). */
export function ProjectsHome() {
	const { t } = useMessages(messages);
	const pi = useWorkspace(PI_WORKSPACE, HERE);
	const here = pi.kind === "ready" ? pi.held.data : undefined;
	const projects = useSelection(AllProjects, { workspace: PI_WORKSPACE });
	const { overlap, error } = useAction();
	const [edited, setEdited] = useState<ReadonlyMap<string, Edited>>(new Map());
	const onEdited = useCallback<OnEdited>(
		(project, change) => setEdited((before) => new Map(before).set(project, { ...before.get(project), ...change })),
		[],
	);
	// The order needs every project, so each page asks for the next one.
	const next = projects.kind === "ready" && projects.moreAfter ? projects.more : undefined;
	const count = projects.kind === "ready" ? projects.rows.length : 0;
	// biome-ignore lint/correctness/useExhaustiveDependencies: `count` tells that a page came.
	useEffect(() => {
		if (next !== undefined) void overlap(next);
	}, [next, count, overlap]);
	return (
		<main className={styles.app} data-projects-home="">
			<div className={styles.column}>
				<div className={styles.head}>
					<Heading className={styles.title} level={1}>
						{t("app")}
					</Heading>
					{here !== undefined && mayMake(here.makes, ProjectKind) ? (
						<NewProject workspace={here.info.workspace} />
					) : null}
					{here?.info.present ? <PiSettings workspace={here.info.workspace} /> : null}
				</div>
				{here?.info.present ? <Loose workspace={here.info.workspace} /> : null}
				{projects.kind === "ready" ? (
					byLastEdited(projects.rows, edited).map(({ row, name }) => (
						<Project key={row} name={name} onEdited={onEdited} workspace={row} />
					))
				) : (
					<NotReady state={projects} />
				)}
				<ErrorLine text={error} />
			</div>
		</main>
	);
}

/** The gear: Pi's settings, whose You group leads to the person's own. */
function PiSettings({ workspace }: { readonly workspace: WorkspaceId }) {
	const { t } = useMessages(messages);
	const links = useLinks();
	return (
		<IconButton
			aria-label={t("settings")}
			onClick={() => links.open({ kind: "workspace", workspace }, { kind: "settings" })}
			title={t("settings")}
		>
			<SettingsIcon />
		</IconButton>
	);
}

/** Makes a project in Pi's own form (name, folder, model, Private), then opens its new session in Coding. */
function NewProject({ workspace }: { readonly workspace: WorkspaceId }) {
	const { t } = useMessages(messages);
	const links = useLinks();
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button hierarchy="primary" iconStart={<AddIcon />} onClick={() => setOpen(true)}>
				{t("newProject")}
			</Button>
			{open ? (
				<AddThing
					onAdded={(added) => {
						setOpen(false);
						if (added.kind === "workspace") links.open(added, newSessionAt(added.workspace));
					}}
					onClose={() => setOpen(false)}
					start={{ kind: ProjectKind.name }}
					workspace={workspace}
				/>
			) : null}
		</>
	);
}

/** The sessions right in Pi, in no project. */
function Loose({ workspace }: { readonly workspace: WorkspaceId }) {
	const { t } = useMessages(messages);
	return <Card name={t("noProject")} workspace={workspace} />;
}

/** A project: its card, with its tasks. */
function Project(props: { readonly name: string; readonly workspace: WorkspaceId; readonly onEdited: OnEdited }) {
	const { workspace, onEdited } = props;
	const todo = useTodo(workspace);
	const modified = todo.kind === "ready" ? todo.modified : undefined;
	useEffect(() => {
		if (modified !== undefined) onEdited(workspace, { todo: modified });
	}, [workspace, modified, onEdited]);
	return <Card {...props} todo={todo} />;
}

type CardProps = {
	readonly name: string;
	readonly workspace: WorkspaceId;
	readonly todo?: Todo;
	readonly onEdited?: OnEdited;
};

/** Whether a project's tasks give no reason to show it. Ones that can't be read do: there may be some. */
const nothingIn = (todo: Todo) =>
	todo.kind === "ready"
		? todo.tasks.length + todo.unread.length === 0
		: todo.kind === "loading" || todo.kind === "no-folder";

/** A place's name, its sessions with the new session beside them, and under them its tasks, only if it has any. A project with neither is not shown. */
function Card({ name, workspace, todo, onEdited }: CardProps) {
	const { t } = useMessages(messages);
	const links = useLinks();
	const title = useId();
	const sessions = useSelection(SessionsHere, { workspace });
	// One mark for the place: a running session first, else an answer the person has not seen yet.
	const marks = sessions.kind === "ready" ? sessions.rows.map(markOf) : [];
	const mark = (["working", "unread"] as const).find((status) => marks.includes(status));
	const newest = sessions.kind === "ready" ? sessions.rows[0]?.touchedAt : undefined;
	useEffect(() => {
		if (newest !== undefined) onEdited?.(workspace, { sessions: newest });
	}, [workspace, newest, onEdited]);
	// The card stays mounted while it draws nothing: a new session or task brings it back.
	if (todo !== undefined && sessions.kind === "ready" && sessions.rows.length === 0 && nothingIn(todo)) return null;
	return (
		<section aria-labelledby={title} className={styles.card} data-projects-card={workspace}>
			<div className={styles.name}>
				<Heading id={title} level={2}>
					{name}
				</Heading>
				{mark === undefined ? null : <SessionMark status={mark} />}
			</div>
			<Fold
				beside={
					<ButtonLink
						aria-label={t("newSessionIn", name)}
						hierarchy="secondary"
						href={links.href({ kind: "workspace", workspace }, newSessionAt(workspace))}
						iconStart={<AddIcon />}
					>
						{t("newSession")}
					</ButtonLink>
				}
				label={
					sessions.kind === "ready"
						? `${t("sessions")} ${sessions.rows.length}${sessions.moreAfter ? "+" : ""}`
						: t("sessions")
				}
			>
				<Sessions sessions={sessions} />
			</Fold>
			{todo?.kind === "ready" && todo.tasks.length + todo.unread.length > 0 ? (
				<Fold label={`${t("todos")} ${todo.tasks.length}`}>
					<Todos todo={todo} workspace={workspace} />
				</Fold>
			) : null}
		</section>
	);
}

/** A list under the button that opens it, with what goes to the button's right (`beside`). */
function Fold(props: { readonly label: string; readonly beside?: ReactNode; readonly children: ReactNode }) {
	const [open, setOpen] = useState(false);
	const panel = useId();
	return (
		<div className={styles.fold}>
			<div className={styles.head}>
				<Button
					aria-controls={panel}
					aria-expanded={open}
					hierarchy="tertiary"
					iconEnd={<ChevronRightIcon className={styles.chevron} />}
					onClick={() => setOpen(!open)}
				>
					{props.label}
				</Button>
				{props.beside}
			</div>
			<div className={styles.panel} hidden={!open} id={panel}>
				{open ? props.children : null}
			</div>
		</div>
	);
}

/** The sessions of a place, each a link to it. */
function Sessions({ sessions }: { readonly sessions: ReturnType<typeof useSelection<WorkspaceId>> }) {
	const { t } = useMessages(messages);
	const links = useLinks();
	const action = useAction();
	const [all, setAll] = useState(false);
	if (sessions.kind !== "ready") return <NotReady state={sessions} />;
	const { rows, moreAfter, more } = sessions;
	if (rows.length === 0) return <Text>{t("noSessions")}</Text>;
	return (
		<>
			<ul className={styles.list}>
				{(all ? rows : rows.slice(0, FIRST)).map((row) => (
					<li key={row.row}>
						<a className={styles.session} href={links.href({ kind: "workspace", workspace: row.row }, IN_CODING)}>
							<SessionMark reason={reasonOf(row)} status={markOf(row)} />
							<span className={styles.sessionName}>{row.name}</span>
							<TimeAgo at={row.touchedAt} className={styles.time} />
						</a>
					</li>
				))}
			</ul>
			{!all && rows.length > FIRST ? (
				<Button hierarchy="tertiary" onClick={() => setAll(true)}>
					{t("showRest", `${rows.length - FIRST}${moreAfter ? "+" : ""}`)}
				</Button>
			) : moreAfter ? (
				<Button hierarchy="tertiary" onClick={() => action.run(more)} pending={action.pending}>
					{t("showMore")}
				</Button>
			) : null}
			<ErrorLine text={action.error} />
		</>
	);
}

/** The pending tasks of a project. A held one opens a new session there, its prompt written. */
function Todos(props: { readonly todo: Extract<Todo, { kind: "ready" }>; readonly workspace: WorkspaceId }) {
	const { tasks, unread, partial } = props.todo;
	const { workspace } = props;
	const { t } = useMessages(messages);
	const links = useLinks();
	const host = useHost();
	const [all, setAll] = useState(false);
	const shown = all ? tasks : tasks.slice(0, FIRST);
	const solve = ({ path, source }: FileTask) => {
		slotOf(host, WaitingPrompt, workspace).set(solvePrompt(t, path, source));
		links.open({ kind: "workspace", workspace }, newSessionAt(workspace));
	};
	return (
		<>
			<ul className={styles.list}>
				{shown.map((task, at) => {
					const before = shown[at - 1];
					return (
						// biome-ignore lint/suspicious/noArrayIndexKey: two tasks may have the same text; a place is all a task has.
						<li key={at}>
							{task.section !== undefined && (task.section !== before?.section || task.file !== before.file) ? (
								<Heading className={styles.section} level={3}>
									{task.section}
								</Heading>
							) : null}
							<TaskRow onHold={() => solve(task)} task={task} />
						</li>
					);
				})}
			</ul>
			{shown.length < tasks.length ? (
				<Button hierarchy="tertiary" onClick={() => setAll(true)}>
					{t("showRest", String(tasks.length - shown.length))}
				</Button>
			) : null}
			{unread.length > 0 ? <Text render={<p />}>{t("unread", unread.join(", "))}</Text> : null}
			{partial ? <Text render={<p />}>{t("partial")}</Text> : null}
		</>
	);
}

/** A task, cut to two lines until it is opened, with the path of its file when it is not the project's own. */
function TaskRow({ task, onHold }: { readonly task: FileTask; readonly onHold: () => void }) {
	const { t } = useMessages(messages);
	const hold = useHold(onHold);
	return (
		<details className={styles.task}>
			<summary title={t("holdToSolve")} {...hold}>
				<span aria-hidden className={styles.box} />
				<span className={styles.taskBody}>
					<span className={styles.taskText}>{task.text}</span>
					{task.file.includes("/") ? <span className={styles.file}>{task.file}</span> : null}
				</span>
			</summary>
			{task.detail === "" ? null : <p className={styles.detail}>{task.detail}</p>}
		</details>
	);
}

/** What a list says until it is ready. */
function NotReady({
	state,
}: {
	readonly state:
		| { readonly kind: "loading" }
		| { readonly kind: "unavailable"; readonly why: string | undefined }
		| { readonly kind: "failed"; readonly error: string };
}) {
	const { t } = useMessages(messages);
	if (state.kind === "failed") return <ErrorLine text={state.error} />;
	return <Text>{state.kind === "loading" ? t("loading") : (state.why ?? t("unavailable"))}</Text>;
}
