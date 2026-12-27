// The pending tasks of a TODO.md. A task is a list item with an empty checkbox, at any depth, or a list item with no
// checkbox at the left margin. What is indented under a task is its detail. A done task is left out with its detail.

/** A pending task: its first line, what follows it, the heading it is under, and its lines as the file has them. */
export type Task = {
	readonly text: string;
	readonly detail: string;
	readonly section: string | undefined;
	readonly source: string;
};

const ITEM = /^(\s*)(?:[-*+]|\d+[.)])\s+(?:\[([ xX])\]\s+)?(.*)$/;

/** The pending tasks of `markdown`, in its order. */
export function tasksOf(markdown: string): readonly Task[] {
	const tasks: { text: string; detail: string[]; section: string | undefined; source: string[] }[] = [];
	let section: string | undefined;
	// The item the following indented lines belong to: a pending one, or `done` to drop them.
	let current: (typeof tasks)[number] | "done" | undefined;
	for (const line of markdown.split(/\r?\n/)) {
		// The first-level heading is the file's title, not a section.
		const heading = /^(#{1,6})\s+(.+)$/.exec(line);
		if (heading) {
			section = heading[1] === "#" ? undefined : plain(heading[2] ?? "");
			current = undefined;
			continue;
		}
		const item = ITEM.exec(line);
		if (item && (item[2] !== undefined || item[1] === "")) {
			if (item[2] === undefined || item[2] === " ") {
				current = { text: plain(item[3] ?? ""), detail: [], section, source: [line.trim()] };
				tasks.push(current);
			} else current = "done";
		} else if (line.trim() === "") continue;
		else if (/^\s/.test(line)) {
			if (current !== undefined && current !== "done") {
				current.detail.push(plain(line.trim()));
				current.source.push(line.trimEnd());
			}
		} else current = undefined;
	}
	return tasks.map(({ text, detail, section, source }) => ({
		text,
		detail: detail.join("\n"),
		section,
		source: source.join("\n"),
	}));
}

/** `text` without the marks of bold and code. */
function plain(text: string): string {
	return text.replaceAll("**", "").replaceAll("`", "").trim();
}
