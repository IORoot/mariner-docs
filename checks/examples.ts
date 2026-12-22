/**
 * Every `mariner` block parses, and names a renderer that exists. Every `ts` block
 * type-checks against the current source. Every `yaml` block is a poller config that must read. `sh`, `text`
 * and `output` are the explicit "not code" marks and are skipped.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parse, rendererNames } from "mariner-js";
import { isLargeFence, pictureName } from "../.vitepress/diagrams.ts";
import { markdownPages, parseMarkdown, POLLER, read, REPO, SITE, walk, type MdNode } from "./lib.ts";

const CHECK_DIR = join(SITE, ".check");
const NOT_CODE = new Set(["sh", "text", "output"]);

/** `mariner` is a live diagram; `mariner-picture` is only a picture and its source. */
const isMariner = (lang: string): boolean => lang === "mariner" || lang === "mariner-picture";

/** Only a live diagram can be typed out: a picture-only fence has no view to draw into. */
const animateProblems = (block: Block): string[] =>
  block.animate && block.lang !== "mariner"
    ? [`${block.page}:${block.line}: "animate" needs a \`mariner\` fence, not \`${block.lang}\``]
    : [];

/** Every diagram has a picture, drawn by `pnpm docs:images` and committed. */
const pictureProblems = (block: Block): string[] =>
  existsSync(join(SITE, "public", "diagrams", pictureName(block.value.trim(), block.large)))
    ? []
    : [`${block.page}:${block.line}: no picture for this diagram: run pnpm docs:images and commit public/diagrams`];

interface Block {
  readonly page: string;
  readonly line: number;
  readonly lang: string;
  readonly value: string;
  /** Whether the fence asks for the large picture. */
  readonly large: boolean;
  /** Whether the fence asks to be typed out. */
  readonly animate: boolean;
}

const blocks = (): Block[] => {
  const found: Block[] = [];
  for (const page of markdownPages()) {
    walk(parseMarkdown(read(join(SITE, page))), (node: MdNode) => {
      if (node.type === "code" && node.lang) {
        found.push({
          page,
          line: (node as MdNode & { position?: { start: { line: number } } }).position?.start.line ?? 0,
          lang: node.lang,
          value: node.value ?? "",
          large: isLargeFence(node.meta),
          animate: /(^|\s)animate(\s|$)/.test(node.meta ?? ""),
        });
      }
    });
  }
  return found;
};

const marinerProblems = async (block: Block): Promise<string[]> => {
  const where = `${block.page}:${block.line}`;
  try {
    await parse(block.value);
  } catch (error) {
    return [`${where}: mariner block does not parse: ${error instanceof Error ? error.message : String(error)}`];
  }
  const renderer = /^%%\{\s*renderer:\s*([\w-]+)\s*\}%%/m.exec(block.value);
  if (renderer && !rendererNames().includes(renderer[1]!)) return [`${where}: no renderer named ${renderer[1]}`];
  return [];
};

/** Every `yaml` block is a poller config, and must read as one with the poller's own parser. */
const yamlProblems = async (block: Block): Promise<string[]> => {
  const { parseConfig } = (await import(pathToFileURL(join(POLLER, "src/index.ts")).href)) as {
    parseConfig: (text: string) => unknown;
  };
  try {
    parseConfig(block.value);
    return [];
  } catch (error) {
    return [
      `${block.page}:${block.line}: poller config does not parse: ${error instanceof Error ? error.message : String(error)}`,
    ];
  }
};

/** Type-checks every `ts` block at once, each as its own module, against the installed mariner-js. */
const typeProblems = (tsBlocks: Block[]): string[] => {
  rmSync(CHECK_DIR, { recursive: true, force: true });
  mkdirSync(CHECK_DIR, { recursive: true });
  tsBlocks.forEach((block, index) => {
    writeFileSync(join(CHECK_DIR, `block-${index}.ts`), `${block.value}\nexport {};\n`);
  });
  writeFileSync(
    join(CHECK_DIR, "tsconfig.json"),
    JSON.stringify(
      {
        extends: "../tsconfig.json",
        compilerOptions: { types: ["node"], noEmit: true },
        include: ["./*.ts"],
      },
      null,
      2,
    ),
  );
  try {
    execFileSync(join(REPO, "node_modules", ".bin", "tsc"), ["-p", join(CHECK_DIR, "tsconfig.json")], {
      encoding: "utf8",
      stdio: "pipe",
    });
    return [];
  } catch (error) {
    const output = (error as { stdout?: string }).stdout ?? String(error);
    return output
      .split("\n")
      .filter((line) => line.includes("error TS"))
      .map((line) => {
        const match = /block-(\d+)\.ts\((\d+),\d+\): (.*)$/.exec(line);
        if (!match) return `typecheck: ${line}`;
        const block = tsBlocks[Number(match[1])]!;
        return `${block.page}:${block.line} (ts block, line ${match[2]}): ${match[3]}`;
      });
  }
};

export const checkExamples = async (): Promise<string[]> => {
  const all = blocks();
  const problems: string[] = [];
  for (const block of all.filter((b) => isMariner(b.lang))) {
    problems.push(...(await marinerProblems(block)));
    problems.push(...pictureProblems(block));
    problems.push(...animateProblems(block));
  }
  for (const block of all.filter((b) => b.lang === "yaml")) problems.push(...(await yamlProblems(block)));
  const tsBlocks = all.filter((b) => b.lang === "ts");
  if (tsBlocks.length) problems.push(...typeProblems(tsBlocks));
  rmSync(CHECK_DIR, { recursive: true, force: true });
  const unknown = [...new Set(all.map((b) => b.lang))].filter(
    (lang) => !isMariner(lang) && lang !== "ts" && lang !== "yaml" && !NOT_CODE.has(lang),
  );
  for (const lang of unknown)
    problems.push(`code blocks in "${lang}" are not checked: mark them sh, text or output, or check them`);
  return problems;
};
