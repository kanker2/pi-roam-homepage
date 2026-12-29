# Context for agents

Pi Roam plugin, installed from this folder. The page is drawn with the permissions of the person, not with those of the agent.

## How to act
1. Edit the files.
2. Run `npm run format`, `npx tsc -p .`, `npx biome check --error-on-warnings .`, `~/.local/bin/pi-roam plugin check .`, `npm test` and `npm run test:page`.
3. Apply with `pi__control__plugins__apply` and examine `pi__control__plugins__errors`.

`npm run check` fails in the last step with the Node of the system: `pi-roam` needs Node 26.15.1. Use the full path from step 2.

If `package.json` changes, the plugin goes to `needs_install`. Run `npm install --ignore-scripts`. Then remove and install the source with `pi__control__plugins__remove` and `pi__control__plugins__install`, or restart Pi.

## Structure
- `contract.ts`: the app and the two lists (projects and sessions).
- `server.ts`: registers the lists.
- `web.tsx`: registers the app, the composer part and the texts.
- `home.tsx`, `home.module.css`: the page.
- `go-to.tsx`: the app. It sends a session picked from the home to Coding, and shows the page in the other cases. It also opens the Inbox where Coding is not drawn.
- `use-todo.ts`: finds and reads the `TODO.md` files of the project folder, its subfolders, and the folders linked in its root or in a direct subfolder.
- `use-hold.ts`: detects the long press.
- `prompt.tsx`: writes the prompt of the task in the composer of the new session.
- `web-plugin.ts`: names of the plugin in the page.
- `todo.ts`: extracts the open tasks.
- `order.ts`: order of the projects.
- `messages.ts`: texts in English and Spanish.
- `images/`: the screenshots of `README.md`, from a test Pi with invented projects. This repository is public: never use a real Pi for them.
- `test/`: tests of the tasks, the order and the page.
- `plugin.json`, `plugin.ts`, `package.json`, `tsconfig.json`, `biome.json`, `CHANGELOG.md`, `LICENSE`: base of the plugin.
