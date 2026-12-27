# Home de proyectos

Plugin de Pi Roam (`karce.homepage`). Añade la app **Proyectos**, que puede ser la página de inicio.

## Qué muestra
- **Sin proyecto:** siempre la primera. Contiene las sesiones que no están en un proyecto.
- **Proyectos:** todos, excepto los archivados. El último editado sale primero.
- **Sesiones:** las sesiones del proyecto, con su estado y su última actividad.
- **TODOs:** las tareas pendientes de todos los ficheros `TODO.md` de la carpeta del proyecto y de sus subcarpetas. Las tareas de una subcarpeta muestran la ruta de su fichero. Son de solo lectura. Salen debajo de las sesiones, solo si hay alguna.
- **Orden de los TODOs:** primero los del fichero modificado más recientemente. Dentro de cada fichero, primero los del final.
- **Resolver una tarea:** mantén pulsada la tarea medio segundo. Se abre una sesión nueva en el proyecto con el prompt escrito. Revisa el prompt y envíalo. El prompt pide leer el fichero, consultar la información que falte y eliminar la entrada al terminar la tarea. Un prompt nuevo sustituye al anterior si no se ha enviado.
- **Sesión en curso:** los puntos animados junto al nombre indican que una sesión de ese proyecto trabaja ahora.
- **Respuesta sin ver:** si ninguna sesión trabaja, un punto fijo junto al nombre indica que una sesión terminó y aún no has visto su respuesta. Desaparece cuando abres esa sesión. Es propio de cada persona.
- **Nuevo proyecto:** abre el formulario de Pi (nombre, carpeta, modelo y privacidad). Al crear el proyecto, abre su nueva sesión en Coding. Solo lo ve quien puede crear proyectos en Global.
- **Ajustes:** el botón con el engranaje, arriba a la derecha, abre los ajustes de Pi. Para volver, usa Atrás.
- **Nueva sesión:** está a la derecha de «Sesiones». Abre la pantalla de inicio de Coding en ese proyecto. Pi crea la sesión al enviar el primer mensaje.

La fecha de edición es la más reciente entre la última actividad de las sesiones y el último cambio de los ficheros `TODO.md`.

## Límites de la búsqueda
- Busca solo ficheros con el nombre exacto `TODO.md`, en mayúsculas.
- Muestra como máximo unos 20 ficheros `TODO.md` por proyecto.
- No entra en `node_modules` ni en carpetas ocultas, ni en lo que excluye `.gitignore` en un repositorio git.
- Sigue los softlinks a carpetas que están en la raíz del proyecto o en una subcarpeta directa, por ejemplo `plugins-src/` (20 como máximo). No sigue los que están más abajo ni los de dentro de una carpeta enlazada.
- Si la carpeta es muy grande, la lista avisa de que puede faltar algún fichero.

## Uso
1. Abre tu cuenta y entra en **Preferencias**.
2. En **This Pi**, elige **Proyectos** en **Start app**.

Para volver al Home original, elige **Home** en el mismo sitio.

La página lee los ficheros `TODO.md` al abrirse y cada vez que la ventana recibe el foco.

## Licencia
MIT. Consulta `LICENSE`.
