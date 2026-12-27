# Decisiones

- 2026-12-25: `TODO.md` es la única fuente de los TODOs. La página no lo modifica.
- 2026-12-25: «Sin proyecto» sale siempre primero. Los demás se ordenan por última edición y se muestran siempre, salvo los archivados.
- 2026-12-25: «Nueva sesión» está en cada proyecto, no en la cabecera.
- 2026-12-25: la última edición es la fecha más reciente entre la actividad de las sesiones y el cambio de `TODO.md`.
- 2026-12-25: la dependencia de desarrollo es `@earendil-works/pi-roam` 1.11.0, porque la 1.10.0 instalada no está en npm.
- 2026-12-26: «Nuevo proyecto» usa el formulario de Pi (`AddThing`), no uno propio. No crea la carpeta de documentación ni sus 4 ficheros.
- 2026-12-26: en cada proyecto, «Nueva sesión» va a la derecha de «Sesiones» y los TODOs van debajo. Los TODOs solo salen si hay alguno; cada lista se abre por separado.
- 2026-12-26: los TODOs salen de todos los `TODO.md` del árbol del proyecto, con la búsqueda de ficheros de Pi. Se omiten las carpetas ocultas.
- 2026-12-26: una pulsación larga en un TODO abre una sesión nueva con el prompt escrito, sin enviarlo. El agente elimina la entrada al terminar; la página sigue sin modificar ficheros.
- 2026-12-26: la búsqueda de TODOs sigue los softlinks a carpetas de la raíz del proyecto, un solo nivel, para evitar bucles. La búsqueda de Pi no sigue enlaces, así que la página busca aparte en cada carpeta enlazada.
- 2026-12-26: la búsqueda acepta solo el nombre exacto `TODO.md`. No acepta `todo.md` ni otras variantes.
- 2026-12-26: los TODOs se ordenan por la fecha de modificación de su fichero, el más reciente primero. Dentro de cada fichero salen del final al principio.
- 2026-12-26: el prompt de una tarea sustituye en el borrador a los prompts de otras tareas sin enviar. El texto propio de la persona se conserva.
- 2026-12-26: la tarjeta muestra una sola marca: «en curso» tiene prioridad sobre «respuesta sin ver». Usa la regla de Pi (`markOf`), por persona.
- 2026-12-27: el chevron de una lista solo se ve cuando está desplegada, a la derecha del texto. Gira de derecha a abajo al aparecer.
- 2026-12-27: la búsqueda de TODOs sigue también los softlinks de las subcarpetas directas del proyecto. Antes solo seguía los de la raíz, y los de `plugins-src/` no salían. Los enlaces de dentro de una carpeta enlazada siguen sin seguirse, para evitar bucles.
- 2026-12-27: «Nueva sesión» abre la pantalla de inicio de Coding (`~new/<sitio>`), como el botón de Pi. Un enlace al propio sitio abría Ajustes en «Sin proyecto», porque la raíz de Pi no tiene vista.
- 2026-12-27: el repositorio https://github.com/kanker2/pi-roam-homepage es público, con licencia MIT.
