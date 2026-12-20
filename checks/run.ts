/** Runs the five docs checks and reports every failure. Exits 1 if any check failed. */
import { checkCoverage } from "./coverage.ts";
import { checkCrossLinks } from "./cross-links.ts";
import { checkExamples } from "./examples.ts";
import { checkLearning } from "./learning.ts";
import { checkLinks } from "./links.ts";
import { checkUrls } from "./urls.ts";

const checks: [string, () => string[] | Promise<string[]>][] = [
  ["examples", checkExamples],
  ["coverage", checkCoverage],
  ["cross-links", checkCrossLinks],
  ["links", checkLinks],
  ["learning order", checkLearning],
  ["redirects", checkUrls],
];

let failed = 0;
for (const [name, check] of checks) {
  const problems = await check();
  if (problems.length === 0) console.log(`ok    ${name}`);
  else {
    failed += 1;
    console.log(`FAIL  ${name}`);
    for (const problem of problems) console.log(`      ${problem}`);
  }
}
process.exit(failed === 0 ? 0 : 1);
