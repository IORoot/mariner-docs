/**
 * Turns each `mariner` fence into a live diagram, a picture, and the source. A fence
 * in `mariner-picture` gets only the picture and the source, for galleries that would
 * otherwise start too many drawings on one page.
 */
import { pictureName } from "./diagrams.ts";

const escape = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const marinerMarkdown = (md: any): void => {
  const fence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens: any[], index: number, options: unknown, env: unknown, self: unknown) => {
    const token = tokens[index];
    const kind = String(token.info).trim().split(/\s+/)[0];
    if (kind !== "mariner" && kind !== "mariner-picture") return fence(tokens, index, options, env, self);
    const source: string = token.content;
    const picture = `/diagrams/${pictureName(source)}`;
    // The code is shown as plain text under another name, so that `run()` does not take it for a diagram.
    const code = fence([{ ...token, info: "mariner-source" }], 0, options, env, self);
    const live =
      kind === "mariner" ? `<div class="mariner-live"><pre class="mariner">${escape(source)}</pre></div>\n` : "";
    return (
      `<div class="mariner-example" v-pre>\n${live}` +
      `<details class="mariner-picture"><summary>Picture</summary><img src="${picture}" alt="Picture of this diagram" loading="lazy"></details>\n` +
      `${code}</div>\n`
    );
  };
};
