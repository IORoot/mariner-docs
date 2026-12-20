import type { AddressInfo } from "node:net";
import { TOKEN_HEADER } from "mariner-js";
import { createUpdateServer } from "mariner-js/update-server";

// A real server passes `update` on to its diagram's view; this one accepts every update.
const token = "example-token";
const server = createUpdateServer({ token });
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address() as AddressInfo;

const reply = await fetch(`http://127.0.0.1:${port}/update`, {
  method: "POST",
  headers: { [TOKEN_HEADER]: token, "content-type": "application/json" },
  body: JSON.stringify({ web: { cpu: { value: 42, unit: "%" } } }),
});
const body = (await reply.json()) as { rejected: unknown[] };
server.closeAllConnections();
server.close();

if (reply.status !== 200 || body.rejected.length !== 0) {
  console.error(reply.status, body);
  process.exit(1);
}
console.log("update accepted", body);
