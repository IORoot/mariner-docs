# Environment variables

Settings read from the environment by the two servers that ship with mariner.js. Each heading is one variable name, as it is set.

## The update server

The reference update server is started with `node update-server-cli.ts`, from `packages/mariner/src`. See [`createUpdateServer`](/reference/update-server#createUpdateServer).

### MARINER_TOKEN {#MARINER_TOKEN}

The token a client must send in the [`TOKEN_HEADER`](/reference/mariner#TOKEN_HEADER) header to post an update. The server does not start without it. See [Poller](/learn/live-data#poller) in Learn.

### MARINER_PORT {#MARINER_PORT}

The port the update server listens on. Default `8787`. See [Poller](/learn/live-data#poller) in Learn.

### MARINER_HOST {#MARINER_HOST}

The address the update server listens on. Default `127.0.0.1`, which keeps it to this machine. Set it to `0.0.0.0` only if other machines must reach it. See [Poller](/learn/live-data#poller) in Learn.

### MARINER_ORIGINS {#MARINER_ORIGINS}

The page origins that may read the update stream, separated by commas. Default `http://localhost:5173,http://127.0.0.1:5173`, the playground's dev server. See [Poller](/learn/live-data#poller) in Learn.

## The playground's MCP server

`pnpm dev` in the playground also serves MCP. The README describes the tools it offers and how to connect.

### MARINER_MCP_TOKEN {#MARINER_MCP_TOKEN}

The token a client must send. If unset, a token is made on first run and kept in `mariner/mcp-token` under `XDG_CONFIG_HOME` (or `~/.config`), readable by you only. See [Source](/learn/from-text-to-picture#source) in Learn.

### MARINER_MCP_PORT {#MARINER_MCP_PORT}

The port the MCP server listens on. Default `5180`. If it is taken, the server says so and names this variable. See [Source](/learn/from-text-to-picture#source) in Learn.

### MARINER_MCP_HOST {#MARINER_MCP_HOST}

The address the MCP server listens on. Unset, it listens on all addresses. `127.0.0.1` keeps it to this machine. See [Source](/learn/from-text-to-picture#source) in Learn.

### MARINER_MCP_DIR {#MARINER_MCP_DIR}

The folder of `.mariner` files the MCP server can read and write. A relative path starts at the repo root. Default `diagrams`. See [Source](/learn/from-text-to-picture#source) in Learn.
