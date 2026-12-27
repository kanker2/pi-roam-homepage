// What counts as a pending task, and the projects' order.

import assert from "node:assert/strict";
import { it } from "node:test";
import { byLastEdited } from "../order.ts";
import { tasksOf } from "../todo.ts";

it("reads pending tasks with their section and detail, and leaves out done ones", () => {
	const tasks = tasksOf(`# Pendiente

Texto suelto.

- [ ] Uno con \`código\`.
- [x] Hecho
  - detalle de lo hecho

## Red
1. [ ] **Dos**
   - detalle
   más detalle
   - [ ] Anidada
* Sin casilla
`);
	assert.deepEqual(tasks, [
		{ text: "Uno con código.", detail: "", section: undefined, source: "- [ ] Uno con `código`." },
		{
			text: "Dos",
			detail: "- detalle\nmás detalle",
			section: "Red",
			source: "1. [ ] **Dos**\n   - detalle\n   más detalle",
		},
		{ text: "Anidada", detail: "", section: "Red", source: "- [ ] Anidada" },
		{ text: "Sin casilla", detail: "", section: "Red", source: "* Sin casilla" },
	]);
	assert.deepEqual(tasksOf("# Pendiente\n\nNada."), []);
});

it("puts the last edited project first, by its sessions or its TODO.md", () => {
	const project = (row: string, touchedAt: number) => ({ row, touchedAt });
	const order = byLastEdited(
		[project("a", 1), project("b", 2), project("c", 3)],
		new Map([
			["a", { sessions: 5, todo: 9 }],
			["b", { sessions: 7 }],
		]),
	);
	assert.deepEqual(
		order.map(({ row }) => row),
		["a", "b", "c"],
	);
});
