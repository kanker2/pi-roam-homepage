# Contexto para agentes

Plugin de Pi Roam instalado desde esta carpeta. La página se dibuja con los permisos de la persona, no con los del agente.

## Cómo actuar
1. Edita los ficheros.
2. Ejecuta `npm run format`, `npx tsc -p .`, `npx biome check --error-on-warnings .`, `~/.local/bin/pi-roam plugin check .`, `npm test` y `npm run test:page`.
3. Aplica con `pi__control__plugins__apply` y revisa `pi__control__plugins__errors`.

`npm run check` falla en el último paso con el Node del sistema: `pi-roam` pide Node 26.15.1. Usa la ruta completa del paso 2.

Si cambia `package.json`, el plugin queda en `needs_install`. Ejecuta `npm install --ignore-scripts`, y después quita e instala la fuente con `pi__control__plugins__remove` y `pi__control__plugins__install`, o reinicia Pi.

## Estructura
- `contract.ts`: la app y las dos listas (proyectos y sesiones).
- `server.ts`: registra las listas.
- `web.tsx`: registra la app, la parte del composer y los textos.
- `home.tsx`, `home.module.css`: la página.
- `use-todo.ts`: busca y lee los `TODO.md` de la carpeta del proyecto, sus subcarpetas y las carpetas enlazadas en su raíz o en una subcarpeta directa.
- `use-hold.ts`: detecta la pulsación larga.
- `prompt.tsx`: escribe el prompt de la tarea en el composer de la sesión nueva.
- `web-plugin.ts`: nombres del plugin en la página.
- `todo.ts`: extrae las tareas pendientes.
- `order.ts`: orden de los proyectos.
- `messages.ts`: textos en inglés y español.
- `test/`: pruebas de las tareas, del orden y de la página.
- `plugin.json`, `plugin.ts`, `package.json`, `tsconfig.json`, `biome.json`, `CHANGELOG.md`, `LICENSE`: base del plugin.
