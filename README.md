# Projects home

A start page for [Pi Roam](https://github.com/earendil-works/pi/tree/main/apps/roam) that shows all your projects on one screen: which sessions work now, which answers you did not read, and which tasks are open in the `TODO.md` files.

![The Projects page: the project web-shop is open and shows three sessions, one of them at work, and five tasks from its TODO.md files](images/home.png)

- See at a glance the projects that need you. The projects with nothing pending are in a folded list.
- Start a session in any project with one button.
- Hold a task to open a new session with the prompt already written.

The page is in English and Spanish, and it works on desktop and phone.

## Install

You need Pi Roam 1.10.0 or later. On the machine of your Pi Roam server, run:

```sh
git clone https://github.com/kanker2/pi-roam-homepage.git
pi-roam plugin install ./pi-roam-homepage
```

Keep the folder: Pi Roam loads the plugin from it. You do not have to restart Pi Roam.

To update, run `git pull` in the folder and then `pi-roam apply`.

### Make it your start page

1. Open your account and go to **Preferences**.
2. In **This Pi**, select **Projects** in **Start app**.

To return to the original home page, select **Home** in the same place. You can also open the page without this step: open the command menu (`Ctrl+K`), select **Switch app** and then **Projects**.

## Use

### Projects and sessions

Each card is a project. The last edited project is first, and **No project** (the sessions that are not in a project) is always at the top. Press **Sessions** or **TODOs** to open a list.

| Mark next to the name | Meaning |
|---|---|
| Animated dots | A session of the project works now. |
| Blue dot | A session finished, and you did not see its answer. The dot goes away when you open the session. |

**New session** opens the Coding start screen in that project. **New project** opens the form of Pi Roam, and then the new session of the project. The gear opens the settings of Pi Roam.

### Solve a task from a TODO.md

The page shows the open tasks (`- [ ]`) of all the `TODO.md` files of the project, also those in subfolders. Press a task to see its full text. Hold it for half a second to open a new session with this prompt:

![The Coding start screen in the project web-shop, with a prompt that asks the agent to solve the task "Accept gift cards"](images/task.png)

Nothing is sent before you send it. The prompt tells the agent to read the file, to ask you for missing information, and to delete the entry when the task is complete. The page itself never changes your files.

### Inactive and archived projects

![The lists Inactive, with two projects, and Archived, with two projects and their Restore buttons](images/lists.png)

- **Inactive:** the projects with no TODOs and no pending sessions. A session is pending if it works now, failed, waits for you, or has an answer that you did not see. A project goes back to the main list when it has something pending.
- **Archived:** the archived projects. **Restore** brings a project back with its sessions.

### Go to a session

Open the command menu (`Ctrl+K`) and type a part of the name of a session. This menu is a part of Pi Roam. The session opens in Coding.

![The command menu over the Projects page, with a search for "product" that finds the session "Faster product images"](images/search.png)

### On a phone

<img src="images/phone.png" alt="The Projects page on a phone, with the sessions and the tasks of the project web-shop" width="320">

## Details

- **Permissions:** the page uses your own permissions. You see only what you can open. **New project** and **Restore** show only if you can do that action. The marks and the **Inactive** list are different for each person, because they depend on the answers that each person saw.
- **Last edited:** the most recent of the last session activity and the last change to the `TODO.md` files.
- **Order of the tasks:** the tasks of the last changed file are first. In each file, the last tasks are first.
- **Refresh:** the page reads the `TODO.md` files when it opens and each time the window gets the focus.
- **A new prompt** from a task replaces the previous one if you did not send it. Your own text stays.

### Limits of the TODO search

- It finds only files with the exact name `TODO.md`, in uppercase.
- It shows a maximum of approximately 20 `TODO.md` files for each project.
- It does not go into `node_modules`, hidden folders, or what `.gitignore` excludes in a git repository.
- It follows symbolic links to folders that are in the project root or in a direct subfolder (20 maximum). It does not follow links that are deeper, or links in a linked folder.
- If the folder is very large, the list tells you that some files can be missing.

## Development

The structure of the code and the checks are in [AGENTS.md](AGENTS.md). The decisions are in [DECISIONS.md](DECISIONS.md).

## License

MIT. See [LICENSE](LICENSE).
