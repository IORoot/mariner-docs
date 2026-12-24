# Update server

The update server takes values over HTTP and streams each accepted one to the pages that show the diagram. It keeps nothing: a page shows values from the next update after it connects. It runs on Node.js, and the reference server is started from the repo root:

```sh
MARINER_TOKEN=dev-token pnpm update-server diagram.mariner
```

The diagram's file is optional. Given it, the server names each id an update sends that the diagram does not have, and it picks up edits to the file as they are saved.

## In the local playground

Under `pnpm dev` there is no need to start it by hand: **[Settings](/learn/what-is-written#setting) → Live data → Update server** runs it inside the dev server, and the open diagram receives what arrives. The port and token, `8787` and `dev-token` unless changed, can be edited while it is off. They are kept, with the switch, in `~/.config/mariner/live.json`, so a server left on starts with the next `pnpm dev`. It listens on `127.0.0.1` only, and takes none of the settings below. A built or hosted playground has no such switch.

## Settings

The server reads these from the environment.

### MARINER_TOKEN {#MARINER_TOKEN}

The token a client must send in the [`TOKEN_HEADER`](/reference/mariner#TOKEN_HEADER) header to post an update. The [poller](/live-data/poller)'s `token` must be the same. The server does not start without it.

### MARINER_PORT {#MARINER_PORT}

The port the server listens on. Default `8787`.

### MARINER_HOST {#MARINER_HOST}

The address the server listens on. Default `127.0.0.1`, which keeps it to this machine. Set it to `0.0.0.0` only if other machines must reach it.

### MARINER_ORIGINS {#MARINER_ORIGINS}

The page origins that may read the update stream, separated by commas. Default `http://localhost:5173,http://127.0.0.1:5173`, the playground's dev server. The token is only for writing: it never goes to the browser.

## Endpoints

- **`POST /update`** takes a [batch](/live-data/send-values#a-batch) as JSON, with the token. The reply lists each id Mariner could not apply, and why, as a [`LiveReply`](/reference/mariner#LiveReply). A request without the token, or with the wrong one, gets a 401 that says nothing about the token. A body over 1 MiB is refused.
- **`DELETE /update/<id>/<metric>`** removes one metric from a node or link. It takes the token too.
- **`GET /events`** is the stream. Each accepted change is sent to every page connected to it, and a page applies it as it arrives.

## Connect a page

The playground connects by itself to the server its settings switch on. It connects to one started by hand when its address is given as `?updates=http://127.0.0.1:8787/events`. A page of your own connects with [`connectUpdates`](/reference/mariner#connectUpdates), with the server's `/events` URL. The [live updates quick start](/quick-start/live-updates) builds one.

## Serve other machines

Keep `MARINER_HOST` at `127.0.0.1` unless another machine must post to the server. A machine that can reach the port can post values if it has the token, so keep the token secret and the host private. The server speaks plain HTTP, so the token travels unencrypted on a network.

The module behind the server is documented in [`mariner-js/update-server`](/reference/update-server).
