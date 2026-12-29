# Run the playground locally

The playground is the editor the library is developed in: write a diagram as text on one side, see it drawn on the other. It runs from the library's repo.

Needs Node.js 22.18 or later and pnpm.

```sh
git clone https://github.com/IORoot/mariner.js
cd mariner.js
pnpm install
pnpm dev
```

`pnpm dev` starts the playground at `http://localhost:5173`. Open it and type a diagram into the editor:

```mariner
server web "Web"
database db "Postgres"
web ==> db : SQL
```

The picture updates as you type. What is in the playground is described in [Use the playground](/guides/use-the-playground). Each change you make on screen is written back into the text, so the text is always the full record.

To see every renderer draw the same diagram, use the renderer list in the playground. A diagram can also name one in its header; the [block language](/reference/block-language#renderer) lists the header settings.

The playground also serves an MCP endpoint, so an AI tool can read and change the diagram too. See [connect an AI to the playground over MCP](/agents/connect-over-mcp).

## With Docker

If you have Docker, one command runs the playground, with nothing else to install:

```sh
git clone https://github.com/IORoot/mariner.js
cd mariner.js
docker compose up
```

| Address | What it is |
| --- | --- |
| `http://localhost:8800` | The playground. |
| `http://localhost:8801/mcp` | The [MCP server](/agents/connect-over-mcp). The command that adds it to Claude Code is in the output. |
| `http://localhost:8802` | The [update server](/live-data/update-server), once you switch it on in [Settings](/learn/what-is-written#setting), under Live data. |

Your `.mariner` files are in the `diagrams` folder. After you update your clone, run `docker compose up --build`.

The ports are open to your computer only. Leave them that way, because the container treats your browser's Docker address [as your own machine](/agents/mcp-settings#MARINER_TRUSTED_ADDRESS).

## Check your setup

To check your setup, run the tests with `pnpm test`, and `pnpm build` to build the playground.
