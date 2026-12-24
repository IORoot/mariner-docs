# Connect an AI to the playground over MCP

`pnpm dev` also serves MCP, the protocol AI tools use to call tools, on port `5180`. A connected AI can read and change the diagram in the playground, and the `.mariner` files in a folder at the repo root.

Start the playground first, as [the playground guide](/guides/run-the-playground) describes. It prints the command that adds the server to Claude Code. The command has this form:

```sh
claude mcp add --transport http mariner http://localhost:5180/mcp --header "Authorization: Bearer <token>"
```

Replace `<token>` with the token the playground printed. Without it, the server refuses the connection. To choose the token yourself, set [`MARINER_MCP_TOKEN`](/agents/mcp-settings#MARINER_MCP_TOKEN) before `pnpm dev`; otherwise one is made on first run and kept on your machine.

## What the AI can do

- List, read, create and edit `.mariner` files in the `diagrams` folder, which [`MARINER_MCP_DIR`](/agents/mcp-settings#MARINER_MCP_DIR) changes.
- Read the text in the playground tab and change it. Each change shows at once, is one step to undo, and is listed in the history.
- Open a file in the tab, and save the tab's text to a file.
- Take a picture of the diagram, set the camera, focus on a node, select a node or link, collapse and open platforms, switch renderer, and ask for a re-layout.

It cannot write text that does not parse, or text that has changed since it read it. It cannot delete a file or reach anything outside the folder.

While a tab can be driven, it shows an **AI** button that flashes on each change. Click it to stop that tab being driven until you reload it.

## The tools

The server offers these tools. The ones about files work on the `diagrams` folder, and the ones about the tab work on the playground tab that was focused last.

| Tool                                               | What it does                                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `reference`                                        | Gives the syntax of the text, and the entity types, icons and renderers there are.                 |
| `list_files`, `read_file`                           | List the `.mariner` files, and read one with its revision.                                         |
| `create_file`, `replace_in_file`, `replace_file`   | Make a file, or change a passage or the whole of one. [Source](/learn/from-text-to-picture#source) that does not parse is refused.         |
| `read_tab`                                         | Reads the text in the tab.                                                                         |
| `replace_in_tab`, `replace_tab`                    | Change a passage or the whole of the text in the tab.                                              |
| `open_in_tab`, `save_tab`                          | Open a file in the tab, and save the tab's text to a file.                                         |
| `picture`                                          | Takes a picture of the diagram in the tab.                                                         |
| `set_camera`                                       | Sets `angle` (`iso` or `top`), `panX`, `panY`, `zoom` (0.1 to 64) and `yaw`. With none, it only says where the camera is. |
| `set_renderer`, `relayout`                         | Switch the renderer, and place the objects again.                                                  |
| `select`, `focus`, `collapse`                      | Select a node or link, centre a node in the view, and collapse or open platforms. The text is not changed. |

## Remote and network access

The port serves only MCP, and refuses requests from web pages. To connect from another machine, use this machine's address in place of `localhost`. The server speaks plain HTTP, so the token travels unencrypted unless you put your own HTTPS tunnel in front of it. Anyone who has the token can read, add and change diagrams.

The tabs of the playground reach it through the playground's own server, which needs no token. Do not put a tunnel in front of the playground's own port, only the MCP port. A built playground has no MCP.

Set [`MARINER_MCP_HOST`](/agents/mcp-settings#MARINER_MCP_HOST) to `127.0.0.1` to keep the server to this machine. [`MARINER_MCP_PORT`](/agents/mcp-settings#MARINER_MCP_PORT) changes the port, and so does **MCP** in the playground's settings, which also starts and stops the server and shows, copies and replaces the token.
