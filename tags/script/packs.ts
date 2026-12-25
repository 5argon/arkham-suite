/**
 * Reading and writing the pack files, `src/tagged-cards/<pack>.ts`. They are plain data, so a script edits
 * the cards as objects and writes the file again.
 */
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { BaseTag, TaggedCard } from "../src/index.ts";
import { loadCardMetadata, metadataLines } from "./card-metadata.ts";
import { srcDir } from "./paths.ts";

const packDir = join(srcDir, "tagged-cards");
const fileOf = (pack: string): string => join(packDir, `${pack}.ts`);

/** The pack files' names without `.ts`. */
export async function listPacks(): Promise<string[]> {
  return (await readdir(packDir))
    .filter((f) => f.endsWith(".ts") && f !== "index.ts")
    .map((f) => f.slice(0, -3))
    .sort();
}

/** The cards of a pack, none when it has no file yet. */
export const loadPack = async (pack: string): Promise<TaggedCard[]> =>
  existsSync(fileOf(pack)) ? ((await import(fileOf(pack))) as { default: TaggedCard[] }).default : [];

const key = (k: string): string => (/^[A-Za-z_]\w*$/.test(k) ? k : JSON.stringify(k));
function literal(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(literal).join(", ")}]`;
  if (v !== null && typeof v === "object") return `{ ${Object.entries(v).map(([k, x]) => `${key(k)}: ${literal(x)}`).join(", ")} }`;
  return JSON.stringify(v);
}
const tagList = (tags: readonly BaseTag[], indent: string): string =>
  tags.length ? `[\n${tags.map((t) => `${indent}  ${literal(t)},\n`).join("")}${indent}]` : "[]";

function tabooBox(taboo: NonNullable<TaggedCard["taboo"]>): string {
  if ("same" in taboo) return literal(taboo);
  const { change, text, tags, upgrades } = taboo;
  return [
    "{",
    `      change: ${JSON.stringify(change)},`,
    `      text: ${JSON.stringify(text)},`,
    `      tags: ${tagList(tags, "      ")},`,
    ...(upgrades ? ["      upgrades: [", ...upgrades.map((u) => `        ${literal(u)},`), "      ],"] : []),
    "    }",
  ].join("\n");
}

/** A tag without its note, keys in order at every depth, to find it again. */
function keyOf(tag: object): string {
  const sorted = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(sorted) : v !== null && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted((v as Record<string, unknown>)[k])])) : v;
  const { note: _, ...rest } = tag as { note?: string };
  return JSON.stringify(sorted(rest));
}

/**
 * The cards with the notes the pack file has now put back, on each tag that is still there and on the card, so a
 * script that edits cards read without their notes keeps them.
 */
async function keepNotes(pack: string, cards: readonly TaggedCard[]): Promise<TaggedCard[]> {
  const now = new Map((await loadPack(pack)).map((c) => [c.code, c]));
  return cards.map((card) => {
    const was = now.get(card.code);
    if (!was) return card;
    const notes = new Map(was.tags.flatMap((t) => (t.note === undefined ? [] : [[keyOf(t), t.note] as const])));
    const tags = card.tags.map((t) => (t.note !== undefined || !notes.has(keyOf(t)) ? t : { ...t, note: notes.get(keyOf(t)) }));
    return { ...card, ...(card.note === undefined && was.note !== undefined ? { note: was.note } : {}), tags };
  });
}

/** Writes a pack file. Level, type and upgrades come from the card database, whatever the cards say. */
export async function savePack(pack: string, written: readonly TaggedCard[]): Promise<void> {
  const metadata = await loadCardMetadata();
  const cards = await keepNotes(pack, written);
  const body = cards.map((c) =>
    [
      "  {",
      `    code: ${JSON.stringify(c.code)},`,
      `    name: ${JSON.stringify(c.name)},`,
      `    text: ${JSON.stringify(c.text)},`,
      ...metadataLines(metadata.get(c.code)),
      ...(c.note !== undefined ? [`    note: ${JSON.stringify(c.note)},`] : []),
      `    tags: ${tagList(c.tags, "    ")},`,
      ...(c.taboo ? [`    taboo: ${tabooBox(c.taboo)},`] : []),
      "  },",
    ].join("\n"),
  );
  await writeFile(
    fileOf(pack),
    `import type { TaggedCard } from "../type.ts";\n\nconst taggedCards: TaggedCard[] = [\n${body.join("\n")}\n];\nexport default taggedCards;\n`,
  );
}

/** Adds a new pack to `src/tagged-cards/index.ts`. */
export async function registerPack(pack: string): Promise<void> {
  const path = join(packDir, "index.ts");
  let index = await readFile(path, "utf8");
  if (index.includes(`"./${pack}.ts"`)) return;
  const lastImport = index.split("\n").filter((l) => /^import .* from "\.\/.*\.ts";$/.test(l)).at(-1)!;
  index = index.replace(lastImport, `${lastImport}\nimport ${pack} from "./${pack}.ts";`).replace(/\n\];/, `\n  ...${pack},\n];`);
  await writeFile(path, index);
}
