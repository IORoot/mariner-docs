/**
 * Highlights the Source of a `mariner` block in the code the docs show. The tokens follow the
 * parser's: `%%` comments, the header line, quoted labels, the link operators, the entity types,
 * and the `[name: value]` attributes. The entity types are read from the Entity types page, so a
 * new type shows up here once it has a heading there.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/** Every entity type named by a heading on the Entity types page: objects, plain shapes and platforms. */
const entityTypes = (): string[] =>
  readFileSync(join(here, "..", "syntax", "entity-types.md"), "utf8")
    .split("\n")
    .filter((line) => line.startsWith("### "))
    .map((line) => line.slice(4).trim());

const types = entityTypes()
  // Longest first, so that `printer-3d` is not read as `printer`.
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");

/** A TextMate grammar for Shiki, named `mariner-source` after the fence language the docs use. */
export const marinerSource = {
  name: "mariner-source",
  scopeName: "source.mariner-source",
  repository: {},
  patterns: [
    { name: "meta.header.mariner", match: "^%%\\{.*\\}%%" },
    { name: "comment.line.percent.mariner", match: "%%.*$" },
    { name: "string.quoted.double.mariner", match: '"[^"]*"?' },
    { name: "keyword.operator.link.mariner", match: "<-->|-->|---|-\\.->|==>" },
    { name: "entity.name.type.mariner", match: `\\b(?:${types})\\b` },
    {
      name: "meta.attributes.mariner",
      begin: "\\[",
      end: "\\]",
      patterns: [
        { name: "variable.parameter.mariner", match: "[\\w.-]+(?=\\s*:)" },
        { name: "constant.numeric.mariner", match: "-?\\d+(\\.\\d+)?" },
        { name: "string.quoted.double.mariner", match: '"[^"]*"?' },
      ],
    },
    { name: "constant.numeric.mariner", match: "-?\\b\\d+(\\.\\d+)?\\b" },
  ],
};
