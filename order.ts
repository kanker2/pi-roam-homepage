// The order of the projects: the last edited first.

/**
 * What a project's card tells of it: when it was last edited (its newest session activity and its TODO.md's change),
 * and whether it is inactive: no pending session and no tasks.
 */
export type Edited = {
	readonly sessions?: number | undefined;
	readonly todo?: number | undefined;
	readonly inactive?: boolean;
};

/** `projects`, the last edited first. One with no session and no TODO.md goes by its own time. */
export function byLastEdited<P extends { readonly row: string; readonly touchedAt: number }>(
	projects: readonly P[],
	edited: ReadonlyMap<string, Edited>,
): readonly P[] {
	const at = (project: P) => {
		const { sessions = 0, todo = 0 } = edited.get(project.row) ?? {};
		return Math.max(project.touchedAt, sessions, todo);
	};
	return [...projects].sort((a, b) => at(b) - at(a));
}
