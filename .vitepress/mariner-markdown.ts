/**
 * Turns each `mariner` fence into a live diagram, a picture, and the source. A fence
 * in `mariner-picture` gets only the picture and the source, for galleries that would
 * otherwise start too many drawings on one page.
 */
import { fenceFrame, LARGE_FRAME, pictureName, pictureStyle } from "./diagrams.ts";

const escape = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const marinerMarkdown = (md: any): void => {
  const fence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens: any[], index: number, options: unknown, env: any, self: unknown) => {
    const token = tokens[index];
    const kind = String(token.info).trim().split(/\s+/)[0];
    if (kind !== "mariner" && kind !== "mariner-picture") return fence(tokens, index, options, env, self);
    const source: string = token.content;
    // A fence marked `large` links its picture to the full-size file, for pictures too dense to read small.
    const frame = fenceFrame(env.relativePath, String(token.info).trim().slice(kind.length));
    const isLarge = frame === LARGE_FRAME;
    const name = pictureName(source, frame);
    const picture = `/diagrams/${name}`;
    // The code is shown as plain text under another name, so that `run()` does not take it for a diagram.
    const code = fence([{ ...token, info: "mariner-source" }], 0, options, env, self);
    const style = kind === "mariner" ? ` style="${pictureStyle(source, frame)}"` : "";
    const img = `<img class="mariner-picture" src="${picture}" alt="Picture of this diagram" loading="lazy"${style}>`;
    const picturePart = isLarge
      ? `<a class="mariner-full" href="${picture}" target="_blank" rel="noopener">${img}</a>`
      : img;
    // A live diagram keeps its picture as the placeholder until it is drawn, and for a reader without scripts.
    if (kind === "mariner") {
      // `height=640px` in the fence's info sets the frame's height; the default is 400px.
      const heightAttribute = ` data-height="${frame.height}px"`;
      // `editable` in the info gives a box to type in instead of the code: the diagram redraws as the reader types.
      if (/(^|\s)editable(\s|$)/.test(String(token.info))) {
        return `<div class="mariner-example" v-pre>\n<div class="mariner-live">${picturePart}<textarea class="mariner-input" spellcheck="false" aria-label="Diagram source"${heightAttribute}>${escape(source)}</textarea></div>\n</div>\n`;
      }
      return `<div class="mariner-example" v-pre>\n<div class="mariner-live">${picturePart}<pre class="mariner"${heightAttribute}>${escape(source)}</pre></div>\n${code}</div>\n`;
    }
    return `<div class="mariner-example" v-pre>\n${picturePart}\n${code}</div>\n`;
  };
};
