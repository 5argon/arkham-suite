/**
 * Shared helpers for the tags maintenance scripts: package paths, the tagged cards, the words about the
 * tags, the rulings, and command-line flags.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  isBaseTagType,
  parseParameterTexts,
  parseCategoryText,
  placeOfBaseTag,
  tagCategories,
  type Description,
  type ParameterSpec,
  type ParameterTexts,
  type BaseTag,
  type TaggedCard,
  type CategoryId,
  type CategoryTexts,
} from "../src/index.ts";
import { listPacks, loadPack } from "./packs.ts";
import { cardDataDir, referenceDir, root } from "./paths.ts";

export { referenceDir, root, srcDir } from "./paths.ts";
export const categoryIds = Object.keys(tagCategories) as CategoryId[];

/** A tag as plain data, its parameters readable by name. */
export interface CorpusTag {
  type: string;
  upgrade?: string;
  [parameter: string]: unknown;
}

export interface CorpusCard extends Omit<TaggedCard, "tags"> {
  /** Without their notes, so comparing tags never sees one. */
  tags: CorpusTag[];
  /** The notes of its tags, each with the tag as it is in `tags`. */
  notes: { tag: CorpusTag; note: string }[];
  /** The `src/tagged-cards/<pack>.ts` file the card comes from. */
  pack: string;
}

/**
 * Every tagged card, stamped with its pack, with the tags its pack file writes, their notes set apart.
 */
export async function loadCorpus(): Promise<CorpusCard[]> {
  const packs = await Promise.all((await listPacks()).map(async (pack) => ({ pack, cards: await loadPack(pack) })));
  return packs.flatMap(({ pack, cards }) =>
    cards.map((c) => {
      const notes: CorpusCard["notes"] = [];
      const tags = (c.tags as CorpusTag[]).map(({ note, ...tag }) => {
        if (typeof note === "string") notes.push({ tag, note });
        return tag;
      });
      const taboo = c.taboo && "tags" in c.taboo ? { ...c.taboo, tags: c.taboo.tags.map(({ note: _, ...t }) => t) as typeof c.taboo.tags } : c.taboo;
      return { ...c, tags, notes, pack, taboo };
    }),
  );
}

/** The note on this tag of the card, if it has one. */
export const noteOf = (card: CorpusCard, tag: CorpusTag): string | undefined => card.notes.find((n) => n.tag === tag)?.note;

/** The value following `--name` on the command line, or undefined. */
export function flagValue(argv: string[], name: string): string | undefined {
  const i = argv.indexOf(name);
  return i === -1 ? undefined : argv[i + 1];
}

// ---------- text similarity (TF-IDF cosine over unigrams + bigrams) ----------

/** Card text → tokens: lowercased unigrams + bigrams; traits and icons kept as distinct tokens. */
export function tokenize(text: string): string[] {
  const norm = text
    .toLowerCase()
    .replace(/<[^>]+>/g, " ") // <b>Forced</b> → forced
    .replace(/\[\[([^\]]+)\]\]/g, "trait_$1") // [[Monster]] → trait_monster
    .replace(/\[([a-z_ ]+)\]/g, "icon_$1"); // [action]/[elder_sign] → icon_action…
  const uni = norm.split(/[^a-z0-9_+]+/).filter((t) => t.length > 1);
  const grams = [...uni];
  for (let i = 0; i < uni.length - 1; i++) grams.push(uni[i] + " " + uni[i + 1]);
  return grams;
}

export type SparseVec = Map<string, number>;

/** A TF-IDF index over `texts`: the documents' vectors plus a vectorizer for new text. */
export function tfidfIndex(texts: string[]): { docs: SparseVec[]; vectorize: (text: string) => SparseVec } {
  const docTokens = texts.map(tokenize);
  const df = new Map<string, number>();
  for (const toks of docTokens) for (const t of new Set(toks)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = texts.length;
  const idf = (t: string) => Math.log((n + 1) / ((df.get(t) ?? 0) + 1));
  const vec = (tokens: string[]): SparseVec => {
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    const v: SparseVec = new Map();
    for (const [t, f] of tf) v.set(t, (1 + Math.log(f)) * idf(t));
    return v;
  };
  return { docs: docTokens.map(vec), vectorize: (text) => vec(tokenize(text)) };
}

export function cosine(a: SparseVec, b: SparseVec): number {
  let dot = 0;
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  for (const [t, w] of small) dot += w * (large.get(t) ?? 0);
  const norm = (m: SparseVec) => Math.sqrt([...m.values()].reduce((s, w) => s + w * w, 0));
  return dot / (norm(a) * norm(b) || 1);
}

// ---------- tags ----------

const WORDS: Record<string, (v: unknown) => boolean> = {
  amount: (v) => typeof v === "number" || v === "dynamic",
  number: (v) => typeof v === "number",
  yes: (v) => v === true,
  boolean: (v) => typeof v === "boolean",
  text: (v) => typeof v === "string",
  texts: (v) => Array.isArray(v) && v.every((x) => typeof x === "string"),
};

/** A parameter's definition as one line: `"card" | "either"`, `several of "bless" | "curse"`, or its kind. */
export function parameterKind(spec: ParameterSpec): string {
  if (typeof spec === "string") return spec;
  return "several" in spec ? `several of ${parameterKind(spec.several)}` : spec.map((w) => JSON.stringify(w)).join(" | ");
}

function isValueOf(spec: ParameterSpec, value: unknown): boolean {
  if (typeof spec === "string") return WORDS[spec]?.(value) ?? true;
  if (!("several" in spec)) return spec.includes(value as string);
  return Array.isArray(value) && value.length > 0 && new Set(value).size === value.length && value.every((v) => spec.several.includes(v));
}
/** A tag's parameters as one line, "" when it takes none. */
export const parametersLine = (id: string): string =>
  isBaseTagType(id) ? Object.entries(placeOfBaseTag(id).parameters).map(([k, spec]) => `${k}: ${parameterKind(spec)}`).join("; ") : "";

/**
 * What is wrong with a tag given as plain data: a name that doesn't exist, a parameter it doesn't take or
 * lacks, a value of the wrong kind. The type check says the same of a pack file, this says it before
 * anything is written. Throws.
 */
export function assertTag(tag: CorpusTag): asserts tag is BaseTag & CorpusTag {
  const { type, upgrade: _, ...given } = tag;
  if (!isBaseTagType(type)) throw new Error(`there is no tag "${type}"`);
  const { parameters } = placeOfBaseTag(type);
  for (const [name, value] of Object.entries(given)) {
    const spec = parameters[name] ?? parameters[`${name}?`];
    if (!spec) throw new Error(`${type} has no parameter "${name}" (it takes: ${parametersLine(type) || "none"})`);
    if (!isValueOf(spec, value)) throw new Error(`${type}: ${name} can't be ${JSON.stringify(value)} (${parameterKind(spec)})`);
  }
  for (const name of Object.keys(parameters)) if (!name.endsWith("?") && !(name in given)) throw new Error(`${type} needs "${name}"`);
}

/** Structural equality of two tag objects / argument values. */
export function sameTag(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => sameTag((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

const NO_WORDS: Description = { short: "", long: "" };

/** The words of `text/en`: by category, and those of one prefix, or of one tag or compound. */
export const loadParameterTexts = async (): Promise<ParameterTexts> =>
  parseParameterTexts(await readFile(join(root, "text", "en", "parameters.md"), "utf8"));

export async function loadTexts(): Promise<{ categories: CategoryTexts; prefix: (id: string) => Description; tag: (id: string) => Description }> {
  const read = categoryIds.map(async (id) => [id, parseCategoryText(await readFile(join(root, "text", "en", `${id}.md`), "utf8"))] as const);
  const categories = Object.fromEntries(await Promise.all(read)) as CategoryTexts;
  const prefixes = new Map(Object.values(categories).flatMap((t) => Object.entries(t.prefixes)));
  const tags = new Map(Object.values(categories).flatMap((t) => Object.entries(t.tags)));
  return { categories, prefix: (id) => prefixes.get(id) ?? NO_WORDS, tag: (id) => tags.get(id) ?? NO_WORDS };
}

/** The card database's full text (front and back), by code: `starter`'s copy, made by cards-json's
 *  `card-text` from the community's data. */
export async function loadCardText(): Promise<Map<string, { text?: string; back_text?: string }>> {
  const raw = JSON.parse(await readFile(join(root, "..", "starter", "src", "lib", "server", "data", "card-text.json"), "utf8"));
  return new Map(Object.entries(raw));
}

/** The name of every card of the database, by code. */
export const loadCardNames = async (): Promise<Map<string, string>> =>
  new Map((JSON.parse(await readFile(join(cardDataDir, "cards.json"), "utf8")) as { code: string; name: string }[]).map((c) => [c.code, c.name]));

/** Text as worded, without markup or the ways two databases write the same thing ([free] and [fast],
 *  spacing between icons, curly quotes). */
export const comparableText = (text: string | undefined): string =>
  (text ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/\[\[|\]\]/g, "")
    .replace(/\[free\]/g, "[fast]")
    .replace(/[“”]/g, '"')
    .replace(/’/g, "'")
    .replace(/\]\s*\[/g, "][")
    .replace(/\]\s*(?=\w)/g, "] ")
    .replace(/\s+/g, " ")
    .trim();

/** The database's wording of a card that `text` was taken from: its front, or for the few tagged with
 *  both sides, front and back. Undefined when it says the same. */
export function changedText(text: string, card: { text?: string; back_text?: string } | undefined): string | undefined {
  if (!card) return undefined;
  const front = card.text ?? "";
  const both = card.back_text ? `${front}\n${card.back_text}` : undefined;
  const now = comparableText(text);
  if (now === comparableText(front) || (both && now === comparableText(both))) return undefined;
  return both && now.length > comparableText(front).length + 20 ? both : front;
}

export interface Ruling {
  rulings?: string[];
  notMembers?: { card: string; reason: string; instead?: string }[];
}

/** The rulings of `reference/rulings.json`: those on everything, and those on a tag or compound, its own
 *  and any prefix's. */
export async function loadRulings(): Promise<{ general: string[]; keys: string[]; of: (id: string) => string[] }> {
  const { _comment, _general, ...byKey } = JSON.parse(await readFile(join(referenceDir, "rulings.json"), "utf8")) as Record<string, Ruling>;
  const keys = Object.keys(byKey);
  const matches = (key: string, id: string) => (key.endsWith("*") ? id.startsWith(key.slice(0, -1)) : key === id);
  return {
    general: _general.rulings ?? [],
    keys,
    of: (id) =>
      keys.filter((key) => matches(key, id)).flatMap((key) => [
        ...(byKey[key].rulings ?? []).map((r) => `RULING: ${r}`),
        ...(byKey[key].notMembers ?? []).map((n) => `NOT A MEMBER: ${n.card}: ${n.reason}${n.instead ? ` → ${n.instead}` : ""}`),
      ]),
  };
}
