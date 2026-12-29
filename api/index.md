# API

## How the parts connect

A script or a poller posts values to the update server. The update server streams them to each page. The page applies them through the JavaScript API:

```mariner
%%{ renderer: standard }%%
shell-script sender "**Sender**\nscript or poller"
server updates "Update server" [right-of: sender, gap: 14]
laptop page "Your page" [right-of: updates, gap: 14]
sender --> updates : POST /update
updates --> page : GET /events
```

## The three APIs

mariner.js has three APIs. Each one is for a different kind of program:

| API | Where it runs | Use it to |
| --- | --- | --- |
| [JavaScript API](/api/javascript) | In a web page | Draw a diagram, move around it, listen to it, edit it and save a picture. |
| [Update API](/api/update-api) | Over HTTP | Send live values to diagrams that are already on screen. |
| [MCP API](/api/mcp) | Over HTTP, from the local playground | Let an AI read, write and look at diagrams. |

There is no hosted service. You run each server yourself, and nothing is sent anywhere else.

## Every endpoint

The [update server](/live-data/update-server) listens on `http://127.0.0.1:8787` by default:

| Endpoint | What it does | Needs |
| --- | --- | --- |
| [`POST /update`](/api/update-api#post-update) | Sets live values on nodes and links. | The token |
| [`DELETE /update/<id>/<metric>`](/api/update-api#delete-a-metric) | Takes one metric away. | The token |
| [`GET /events`](/api/update-api#get-events) | Streams each accepted change to a page. | An allowed origin |

The MCP server listens on `http://localhost:5180` by default, while `pnpm dev` runs:

| Endpoint | What it does | Needs |
| --- | --- | --- |
| [`POST /mcp`](/api/mcp#the-endpoint) | Calls one of [19 tools](/api/mcp#tools). | The token |

These are all the endpoints there are. The playground's dev server has a few more under `/__mariner` and `/__live`. They are private to the playground and change without notice.

## The two tokens

The servers have separate tokens, sent in different headers:

| Server | Sent as | Set with |
| --- | --- | --- |
| Update server | `x-mariner-token: <token>` | [`MARINER_TOKEN`](/live-data/update-server#MARINER_TOKEN) |
| MCP server | `Authorization: Bearer <token>` | [`MARINER_MCP_TOKEN`](/agents/mcp-settings#MARINER_MCP_TOKEN) |

Both servers speak plain HTTP, so a token can be read by anyone on the network between the two machines. Keep each server on `127.0.0.1`, or put your own HTTPS in front of it.
