/** What draws the live diagrams, with the docs' icons registered: one script, so that a load that fails can be tried again. */
import { registerIcons } from "mariner-js";
import { sampleIcons } from "../icons.ts";

export { parse, render, sourceSpans } from "mariner-js";
export { frameMap, lookAt, setMapStill } from "../frame.ts";

registerIcons(sampleIcons);
