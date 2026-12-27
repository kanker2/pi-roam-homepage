// The texts people read.

import { projectsHomePlugin } from "./plugin.ts";

export const messages = projectsHomePlugin.messages({
	en: {
		app: "Projects",
		noProject: "No project",
		sessions: "Sessions",
		todos: "TODOs",
		newProject: "New project",
		settings: "Settings",
		newSession: "New session",
		newSessionIn: (project: string) => `New session in ${project}`,
		noSessions: "No sessions yet.",
		unread: (files: string) => `Could not read: ${files}.`,
		partial: "The folder is large: some TODO.md may be missing.",
		holdToSolve: "Hold to open a session with this task",
		solveStart: "Solve this task from",
		solveSteps:
			"Read that file first for its context. Then, before you start, ask me for any information you think you need. When the task is finished and checked, delete its entry from the file, with its detail lines, and leave the other entries as they are.",
		solveEnd: "If you can't finish it, keep the entry and tell me what is left.",
		showRest: (count: string) => `Show the other ${count}`,
		showMore: "Show more",
		loading: "Loading…",
		unavailable: "Not available.",
	},
	es: {
		app: "Proyectos",
		noProject: "Sin proyecto",
		sessions: "Sesiones",
		todos: "TODOs",
		newProject: "Nuevo proyecto",
		settings: "Ajustes",
		newSession: "Nueva sesión",
		newSessionIn: (project: string) => `Nueva sesión en ${project}`,
		noSessions: "Aún no hay sesiones.",
		unread: (files: string) => `No se ha podido leer: ${files}.`,
		partial: "La carpeta es grande: puede faltar algún TODO.md.",
		holdToSolve: "Mantén pulsado para abrir una sesión con esta tarea",
		solveStart: "Resuelve esta tarea de",
		solveSteps:
			"Lee antes ese fichero para tener el contexto. Después, antes de empezar, consúltame cualquier información que consideres que haga falta. Cuando la tarea esté terminada y comprobada, elimina su entrada del fichero, con sus líneas de detalle, y deja las demás como están.",
		solveEnd: "Si no puedes terminarla, conserva la entrada y dime qué falta.",
		showRest: (count: string) => `Ver los ${count} restantes`,
		showMore: "Ver más",
		loading: "Cargando…",
		unavailable: "No disponible.",
	},
});
