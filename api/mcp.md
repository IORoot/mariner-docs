# MCP API

The local playground serves the [Model Context Protocol](https://modelcontextprotocol.io), so that an AI can read, write and look at diagrams. This page describes the endpoint and every tool. To add it to an AI tool, see [Connect over MCP](/agents/connect-over-mcp). A built or hosted playground has no MCP server.

<video src="/guides/ai-draws.mp4" poster="/guides/ai-draws.jpg" aria-label="An AI adds a database and a cache to the diagram over MCP, then selects the database. The AI button flashes on each change" controls loop muted playsinline preload="none"></video>

## The endpoint {#the-endpoint}

`POST http://localhost:5180/mcp`, while `pnpm dev` runs. It uses MCP's Streamable HTTP transport, which carries JSON-RPC 2.0. An MCP client handles all of this for you. To call it by hand, send these headers:

```sh
curl http://localhost:5180/mcp \
  -H "Authorization: Bearer <token>" \
  -H "content-type: application/json" \
  -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc": "2.0", "id": 1, "method": "tools/call",
       "params": {"name": "read_file", "arguments": {"path": "web.mariner"}}}'
```

The reply is one event, whose data is the JSON-RPC result:

```text
event: message
data: {"result":{"content":[{"type":"text","text":"server web \"Web\""},{"type":"text","text":"Revision: 2723678babe6bc76"}]},"jsonrpc":"2.0","id":1}
```

`tools/list` in place of `tools/call` gives every tool with its JSON Schema.

### Refused requests

| Status | Body | Why |
| --- | --- | --- |
| `401` | `unauthorised` | The token is missing or wrong. |
| `403` | `foreign origin` | The request has an `Origin` header, so it came from a web page. |
| `404` | `not found` | The path is not `/mcp`. |
| `405` | a JSON-RPC error | The method is not `POST`. |

A tool that fails still replies `200`. Its result has `"isError": true`, and its text says what went wrong.

## Paths and revisions

A `path` is relative to the [diagrams folder](/agents/mcp-settings#MARINER_MCP_DIR) and ends in `.mariner`, such as `prod/web.mariner`. A path outside the folder is refused.

A `revision` is a short code for one exact text. Reading gives you the revision, and so does each write. To change a text, send the revision you last saw. If a person has edited the text since, the write is refused, so that their work is not lost. Read it again and repeat your change.

A write is also refused if the result does not parse. The reply gives the line, the column and the [error](/syntax/errors). Nothing is written.

## Tools

An argument marked `?` can be left out. The tools for files work on the diagrams folder. The tools for the tab work on the playground tab that the person focused last. If no tab is open, they fail with `No tab is connected`.

<!-- #region tools -->

### Learn the language

| Tool | Arguments | What it does |
| --- | --- | --- |
| `reference` | none | Gives the syntax, and the entity types, icons and renderers there are. Call it before writing a diagram. |

### Files

| Tool | Arguments | What it does |
| --- | --- | --- |
| `list_files` | none | Lists the `.mariner` files. |
| `read_file` | `path` | Gives a file's text and its revision. |
| `create_file` | `path`, `source` | Makes a new file. It won't write over an existing one. |
| `replace_in_file` | `path`, `passage`, `replacement`, `revision` | Replaces one passage. The passage must be in the file exactly once. An empty `replacement` takes it out. |
| `replace_file` | `path`, `source`, `revision` | Replaces the whole text of an existing file. |

No tool deletes a file.

### The text in the tab

| Tool | Arguments | What it does |
| --- | --- | --- |
| `read_tab` | none | Gives the tab's text and its revision. |
| `replace_in_tab` | `passage`, `replacement`, `revision` | Replaces one passage, by the same rules as in a file. |
| `replace_tab` | `source`, `revision` | Replaces the whole text. |
| `open_in_tab` | `path`, `revision` | Opens a file in the tab. The revision is the tab's, not the file's. |
| `arrange` | `method`, `ids?`, `spacing?` | Gives the nodes new places, by [Auto arrange](/learn/looking-and-changing#auto-arrange). `method` is `horizontal`, `vertical`, `tree`, `grid` or `keep`, and `spacing` is from 2 to 100. Give `ids` to arrange only those, or what is on one platform. |
| `save_tab` | `path`, `revision?` | Saves the tab's text to a file. Give the file's revision only to write over an existing file. |

The person sees each change at once, and can undo it.

### The view

These tools change how the diagram is seen, and never its text.

| Tool | Arguments | What it does |
| --- | --- | --- |
| `picture` | none | Gives a PNG of the tab's diagram. If the text can't be drawn as it is now, a second message says why. |
| `set_camera` | `angle?`, `panX?`, `panY?`, `zoom?`, `yaw?` | Moves the camera. `angle` is `iso` or `top`, and `zoom` is from 0.1 to 64. With no arguments it only says where the camera is. |
| `set_renderer` | `renderer` | Changes the renderer. An empty string goes back to the one the text asks for. |
| `relayout` | none | Places every node afresh, except those with a place written in the text. |
| `select` | `id` | Selects a node or a link, to point it out to the person. An empty string selects nothing. |
| `focus` | `id` | Puts a node in the middle of the view. |
| `collapse` | `ids`, `collapsed` | Collapses these platforms, or opens them if `collapsed` is `false`. |

<!-- #endregion tools -->

## A good order to work in

1. Call `reference` once.
2. Call `read_tab` for the text and its revision.
3. Make small changes with `replace_in_tab`. Use the revision from the last reply each time.
4. Call `picture`, and look at the result.
5. Call `save_tab` when the person is happy with it.
