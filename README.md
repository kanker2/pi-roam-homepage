# Projects home

Pi Roam plugin (`karce.homepage`). It adds the **Projects** app, which can be the start page.

## What it shows
- **No project:** always first. It contains the sessions that are not in a project.
- **Projects:** the projects that have pending sessions or TODOs, except the archived ones. A session is pending if it works now, failed, waits for you, or has an answer that you did not see. The last edited project is first.
- **Inactive:** a folded list below the projects, with the projects that have no pending sessions and no TODOs. A project goes back to the main list when it gets a pending session or a TODO. Each person has their own list, because it depends on the answers that they saw. The list shows only if there are inactive projects.
- **Archived:** a folded list at the end, with the archived projects. You cannot open an archived project. **Restore** brings it back, with its sessions. Only persons who can move items in the place of the project see this button.
- **Sessions:** the sessions of the project, with their status and last activity.
- **TODOs:** the open tasks of all `TODO.md` files in the project folder and its subfolders. The tasks of a subfolder show the path of their file. They are read-only. They are below the sessions, and only if there are tasks.
- **Order of the TODOs:** the tasks of the last changed file are first. In each file, the last tasks are first.
- **Solve a task:** hold the task for half a second. A new session opens in the project with the prompt written. Read the prompt and send it. The prompt tells the agent to read the file, to ask for missing information, and to remove the entry when the task is complete. A new prompt replaces the previous one if you did not send it.
- **Session in progress:** the animated dots next to the name show that a session of that project works now.
- **Answer not seen:** if no session works, a fixed dot next to the name shows that a session finished and you did not see its answer. The dot goes away when you open that session. Each person has their own dots.
- **New project:** opens the form of Pi (name, folder, model and privacy). When you create the project, its new session opens in Coding. Only persons who can create projects in Global see this button.
- **Command menu:** a session that you pick in the command menu from this page opens in Coding.
- **Settings:** the gear button at the top right opens the settings of Pi. To return, use Back.
- **New session:** is to the right of "Sessions". It opens the Coding start screen in that project. Pi creates the session when you send the first message.

The edit date is the most recent of the last session activity and the last change to the `TODO.md` files.

## Search limits
- It finds only files with the exact name `TODO.md`, in uppercase.
- It shows a maximum of approximately 20 `TODO.md` files for each project.
- It does not go into `node_modules`, hidden folders, or what `.gitignore` excludes in a git repository.
- It follows symbolic links to folders that are in the project root or in a direct subfolder, for example `plugins-src/` (20 maximum). It does not follow links that are deeper, or links in a linked folder.
- If the folder is very large, the list tells you that some files can be missing.

## Use
1. Open your account and go to **Preferences**.
2. In **This Pi**, select **Projects** in **Start app**.

To return to the original home page, select **Home** in the same place.

The page reads the `TODO.md` files when it opens and each time the window gets the focus.

## License
MIT. See `LICENSE`.
