// The prompt of a held task on its way to Coding's start screen. The home leaves it in a page slot, by project; a part
// of the start screen's composer puts it in the text, for the person to read and send. Nothing is sent by itself.

import { Composer } from "@earendil-works/elanor-react";
import { useMessages, usePageSlot } from "@earendil-works/pi-roam/v1/web";
import type { ComposerButtonProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect } from "react";
import { messages } from "./messages.ts";
import { projectsHomeWeb } from "./web-plugin.ts";

/** The prompt waiting for the start screen of a project (its workspace id). */
export const WaitingPrompt = projectsHomeWeb.pageSlot<string | undefined>("prompt", { initial: undefined });

/** The texts of a task's prompt, in the person's language. */
type Texts = (key: "solveStart" | "solveSteps" | "solveEnd") => string;

/** The prompt that solves the task `source` (its lines) of the file `path`. */
export function solvePrompt(t: Texts, path: string, source: string): string {
	return `${t("solveStart")} ${path}:\n\n${source}\n\n${t("solveSteps")} ${t("solveEnd")}`;
}

/** Where the prompts of tasks are in `text`, from their first words to their last. */
function promptsIn(t: Texts, text: string): { readonly start: number; readonly end: number }[] {
	const [head, tail] = [`${t("solveStart")} `, t("solveEnd")];
	const found = [];
	for (let start = text.indexOf(head); start !== -1; ) {
		const last = text.indexOf(tail, start);
		if (last === -1) break;
		const end = last + tail.length;
		found.push({ start, end });
		start = text.indexOf(head, end);
	}
	return found;
}

/**
 * Draws nothing: takes the waiting prompt into a composer outside a session. It takes the place of the prompts of other
 * tasks not sent yet (the draft of a project outlives its screen); the person's own words stay.
 */
export function PromptPart({ where }: ComposerButtonProps) {
	const { t } = useMessages(messages);
	const [prompt, setPrompt] = usePageSlot(WaitingPrompt, where.workspace);
	const actions = Composer.useActions();
	const starts = where.session === undefined;
	useEffect(() => {
		if (!starts || prompt === undefined) return;
		// A chip counts as one character.
		const text = () =>
			actions
				.getValue()
				.map((part) => (typeof part === "string" ? part : "\uFFFC"))
				.join("");
		const [first, ...rest] = promptsIn(t, text());
		// From the last on, so the places of those before stay.
		for (const { start, end } of rest.reverse())
			actions.insert("", { at: { start: text().slice(0, start).trimEnd().length, end } });
		actions.insert(prompt, first === undefined ? { startLine: true } : { at: first });
		if (text().includes(prompt)) setPrompt(undefined);
		// Not on a touch screen, where the focus raises the keyboard.
		if (window.matchMedia("(any-pointer: fine)").matches) actions.focus();
	}, [starts, prompt, setPrompt, actions, t]);
	return null;
}
