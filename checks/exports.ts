/**
 * The public exports of each entry point, read with TypeScript 5: TypeScript 7 has
 * no JavaScript API (spike S1). Type-only exports count, and so do re-exports.
 */
import ts from "typescript5";
import { MARINER } from "./lib.ts";

/** The entry points a user imports from: `mariner` and its three subpaths. */
export const ENTRY_POINTS = {
  mariner: "packages/mariner/src/index.ts",
  "mariner/markdown-it": "packages/mariner/src/markdown-it.ts",
  "mariner/remark": "packages/mariner/src/remark.ts",
  "mariner/update-server": "packages/mariner/src/update-server.ts",
} as const;

export interface PublicExport {
  readonly entry: keyof typeof ENTRY_POINTS;
  readonly name: string;
}

const root = `${MARINER}/`;

/** Every public export of every entry point, sorted by entry and then by name. */
export const publicExports = (): PublicExport[] => {
  const files = Object.values(ENTRY_POINTS).map((file) => root + file);
  const program = ts.createProgram(files, {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2024,
    lib: ["lib.es2024.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    allowImportingTsExtensions: true,
    noEmit: true,
    strict: true,
    skipLibCheck: true,
    types: ["node"],
    typeRoots: [root + "node_modules/@types"],
  });
  const checker = program.getTypeChecker();
  const result: PublicExport[] = [];
  for (const [entry, file] of Object.entries(ENTRY_POINTS) as [keyof typeof ENTRY_POINTS, string][]) {
    const source = program.getSourceFile(root + file);
    if (!source) throw new Error(`cannot read ${file}`);
    const module = checker.getSymbolAtLocation(source);
    if (!module) throw new Error(`${file} is not a module`);
    for (const symbol of checker.getExportsOfModule(module)) {
      result.push({ entry, name: symbol.getName() });
    }
  }
  return result.sort((a, b) => a.entry.localeCompare(b.entry) || a.name.localeCompare(b.name));
};

if (import.meta.main) {
  for (const { entry, name } of publicExports()) console.log(`${entry}\t${name}`);
}
