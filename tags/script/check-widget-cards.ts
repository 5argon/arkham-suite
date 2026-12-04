/**
 * Runs arkham.life's widget card check after a release: every widget's card list against the lists
 * reviewed on the site (life/src/lib/components/profile/_framework/__snapshots__/widget-cards.txt). A
 * tag change that moves a card in or out of a widget fails here with the diff; keep a change that is
 * meant with `yarn widget-cards:accept` in life. Skipped where arkham.life has no such lists.
 *
 *   node ./script/check-widget-cards.ts
 */
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const life = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "life");
const test = join(life, "src/lib/components/profile/_framework/widget-cards.test.ts");

if (!existsSync(test)) {
  console.log("arkham.life has no widget card lists here: skipped.");
  process.exit(0);
}
const run = spawnSync("yarn", ["widget-cards"], { cwd: life, stdio: "inherit" });
process.exit(run.status ?? 1);
