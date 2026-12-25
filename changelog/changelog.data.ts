/** The changelogs the Changelog pages show, read when the site builds. */
import { readFile } from "node:fs/promises";
import { createMarkdownRenderer } from "vitepress";

const MARINER = "https://raw.githubusercontent.com/IORoot/mariner.js/main/CHANGELOG.md";

declare const data: { mariner: string; documentation: string };
export { data };

export default {
  watch: ["../CHANGELOG.md"],
  async load(): Promise<typeof data> {
    // GitHub now and then answers 503, which would fail the whole publish.
    let response = await fetch(MARINER);
    for (let tries = 1; !response.ok && tries < 5; tries++) {
      await new Promise((resolve) => setTimeout(resolve, tries * 5000));
      response = await fetch(MARINER);
    }
    if (!response.ok) throw new Error(`${MARINER} gave ${response.status}`);
    // HTML is off: a line made from a commit message may hold a tag that is only being talked about.
    const markdown = await createMarkdownRenderer(process.cwd(), { html: false });
    const render = (changelog: string): string => {
      const start = changelog.search(/^## /m);
      if (start < 0) throw new Error("A changelog has no sections");
      return markdown.render(changelog.slice(start));
    };
    return {
      mariner: render(await response.text()),
      documentation: render(await readFile(new URL("../CHANGELOG.md", import.meta.url), "utf8")),
    };
  },
};
