import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const srcDir = join(root, "src");
export const referenceDir = join(root, "reference");
/** The card database and card text the starter site ships. */
export const cardDataDir = join(root, "..", "starter", "src", "lib", "data");
