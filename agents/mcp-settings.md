# MCP settings

The MCP server in the playground reads these from the environment. They are set before `pnpm dev`. See [Connect over MCP](/agents/connect-over-mcp) for how a client uses them.

![Settings, MCP: the switch, port and token of the MCP server](/guides/mcp-settings.png)

### MARINER_MCP_TOKEN {#MARINER_MCP_TOKEN}

The token a client must send. If unset, a token is made on first run and kept in `mariner/mcp-token` under `XDG_CONFIG_HOME` (or `~/.config`), readable by you only. See [Source](/learn/from-text-to-picture#source) in Learn.

### MARINER_MCP_PORT {#MARINER_MCP_PORT}

The port the MCP server listens on. Unset, it is the port chosen under [Settings](/learn/what-is-written#setting), MCP, in the playground, or `5180`. Set, it cannot be changed there. If the port is taken, the server says so.

### MARINER_MCP_HOST {#MARINER_MCP_HOST}

The address the MCP server listens on. Unset, it listens on all addresses. `127.0.0.1` keeps it to this machine.

### MARINER_MCP_DIR {#MARINER_MCP_DIR}

The folder of `.mariner` files the MCP server can read and write. A relative path starts at the repo root. Default `diagrams`. See [Source](/learn/from-text-to-picture#source) in Learn.

### MARINER_TRUSTED_ADDRESS {#MARINER_TRUSTED_ADDRESS}

One IP address to treat as this machine. The playground's MCP tabs, and its MCP and live data settings, answer only this machine, and a browser that reaches a container comes from the address of Docker's network instead. Unset, no other address is trusted. It takes one exact address, with no ranges.

[`docker compose up`](/guides/run-the-playground#with-docker) sets it for you. Anything that comes from the address is trusted, so publish the container's ports to `127.0.0.1` only.
