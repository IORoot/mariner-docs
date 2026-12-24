import { navy, registerRenderer, run } from "mariner-js";
import { createPlan } from "./plan.ts";

// Once it is registered, a header can name it.
registerRenderer("plan", createPlan, navy);
await run({ height: "480px" });
