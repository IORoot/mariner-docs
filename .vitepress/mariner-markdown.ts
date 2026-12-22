/**
 * Turns each `mariner` fence into a live diagram, a picture, and the source. A fence
 * in `mariner-picture` gets only the picture and the source, for galleries that would
 * otherwise start too many drawings on one page.
 */
import { isLargeFence, pictureName } from "./diagrams.ts";

const escape = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const marinerMarkdown = (md: any): void => {
  const fence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens: any[], index: number, options: unknown, env: unknown, self: unknown) => {
    const token = tokens[index];
    const kind = String(token.info).trim().split(/\s+/)[0];
    if (kind !== "mariner" && kind !== "mariner-picture") return fence(tokens, index, options, env, self);
    const source: string = token.content;
    // A fence marked `large` links its picture to the full-size file, for pictures too dense to read small.
    const isLarge = isLargeFence(String(token.info).trim().slice(kind.length));
    const picture = `/diagrams/${pictureName(source, isLarge)}`;
    // The code is shown as plain text under another name, so that `run()` does not take it for a diagram.
    const code = fence([{ ...token, info: "mariner-source" }], 0, options, env, self);
    const img = `<img class="mariner-picture" src="${picture}" alt="Picture of this diagram" loading="lazy">`;
    const picturePart = isLarge
      ? `<a class="mariner-full" href="${picture}" target="_blank" rel="noopener">${img}</a>`
      : img;
    // A live diagram keeps its picture as the placeholder until it is drawn, and for a reader without scripts.
    if (kind === "mariner") {
      // `height=640px` in the fence's info sets the frame's height; the default is 400px.
      const height = /(?:^|\s)height=([\w.%]+)/.exec(String(token.info))?.[1];
      const heightAttribute = height ? ` data-height="${height}"` : "";
      // `zoom=1.5` in the fence's info moves the camera in on the diagram, a factor on its fitted zoom.
      const zoom = /(?:^|\s)zoom=([\d.]+)/.exec(String(token.info))?.[1];
      const zoomAttribute = zoom ? ` data-zoom="${zoom}"` : "";
      // `animate` types the source out in the code panel and draws the diagram as it goes.
      const animateAttribute = /(?:^|\s)animate(?:\s|$)/.test(String(token.info)) ? " data-animate" : "";
      return `<div class="mariner-example" v-pre>\n<div class="mariner-live">${picturePart}<pre class="mariner"${heightAttribute}${zoomAttribute}${animateAttribute}>${escape(source)}</pre></div>\n${code}</div>\n`;
    }
    return `<div class="mariner-example" v-pre>\n${picturePart}\n${code}</div>\n`;
  };
};
