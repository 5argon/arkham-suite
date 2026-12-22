/**
 * Rename a tag, a compound, a prefix or a parameter everywhere it is written, so that only the name changes:
 * the definitions, the pack files with their taboo boxes, the compounds, the words in `text/en`, the rulings,
 * the lint allowlist, the widgets' rules, and the code of arkham.life, arkham-starter.com and ui. Without
 * --write it shows what it would change and writes nothing.
 *
 *   node ./script/rename.ts <old> <new> [--write]                        a tag or a compound
 *   node ./script/rename.ts --parameter <old> <new> [<tag>…] [--write]   a parameter, of these tags or of every tag that takes it
 *   node ./script/rename.ts --prefix <old> <new> [--write]               a prefix; its tags keep their names
 *
 * What a script can't decide is listed at the end for a person: a wildcard entry that covers one name but not
 * the other, a mention in prose outside `text/en`, a parameter's words that its other tags still read. The
 * release files, the digest and arkham.life's copy of the data are written again by `yarn release` and
 * `yarn digest`. Then `yarn build` type-checks what was written, and `yarn changes` shows the rename as one
 * move.
 */
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { baseTagTypes, isBaseTagType, isCompoundTagType, namePatternFits, placeOfBaseTag, type BaseTagType } from "../src/index.ts";
import { referenceDir, root, srcDir } from "./paths.ts";

const argv = process.argv.slice(2);
const write = argv.includes("--write");
const mode = argv.includes("--parameter") ? "parameter" : argv.includes("--prefix") ? "prefix" : "tag";
const [from, to, ...tagsAsked] = argv.filter((a) => !a.startsWith("--"));
const repo = join(root, "..");
if (!from || !to || (mode !== "parameter" && tagsAsked.length)) {
  console.error(
    "Usage: node script/rename.ts <old> <new> [--write]\n" +
      "       node script/rename.ts --parameter <old> <new> [<tag>…] [--write]\n" +
      "       node script/rename.ts --prefix <old> <new> [--write]",
  );
  process.exit(1);
}
function fail(message: string): never {
  console.error(`✗ ${message}`);
  process.exit(1);
}

// ---------- the edits, kept until the end ----------

const edits = new Map<string, { before: string; after: string }>();
/** For a person: what the script can't decide. */
const notes: string[] = [];
const textOf = async (path: string): Promise<string> => edits.get(path)?.after ?? (await readFile(path, "utf8"));
async function change(path: string, edit: (text: string) => string): Promise<void> {
  const before = edits.get(path)?.before ?? (await readFile(path, "utf8"));
  const after = edit(await textOf(path));
  if (after === before) edits.delete(path);
  else edits.set(path, { before, after });
}

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A name standing alone: not part of a longer name, so `as-if` is not found in `c-as-if-x`. */
const named = (name: string): RegExp => new RegExp(`(?<![\\w-])${escape(name)}(?![\\w-])`, "g");
const rel = (path: string): string => relative(repo, path);

async function walk(dir: string, keep: (path: string) => boolean): Promise<string[]> {
  if (!existsSync(dir)) return [];
  const found: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!["node_modules", ".svelte-kit", "paraglide"].includes(entry.name)) found.push(...(await walk(path, keep)));
    } else if (keep(path)) found.push(path);
  }
  return found;
}
const packFiles = () => walk(join(srcDir, "tagged-cards"), (p) => p.endsWith(".ts"));
const textFiles = () => walk(join(root, "text"), (p) => p.endsWith(".md"));
const siteFiles = async (keep: (path: string) => boolean) =>
  (await Promise.all(["life", "starter", "ui"].map((site) => walk(join(repo, site, "src"), keep)))).flat();
const isCode = (p: string): boolean => [".ts", ".js", ".svelte"].includes(extname(p));
const isProse = (p: string): boolean => [".md", ".svx"].includes(extname(p));
const rulingsPath = join(referenceDir, "rulings.json");
const allowPath = join(referenceDir, "lint-allow.json");
const widgetsPath = join(referenceDir, "widgets.json");

/** A JSON file that this package writes, its keys and strings edited; a key that becomes one that is there joins it. */
async function changeJson(path: string, edit: (text: string, key?: string) => string): Promise<void> {
  const merge = (a: unknown, b: unknown): unknown =>
    Array.isArray(a) && Array.isArray(b)
      ? [...a, ...b]
      : a && b && typeof a === "object" && typeof b === "object"
        ? Object.fromEntries(
            [...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, merge((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])]),
          )
        : (b ?? a);
  const map = (value: unknown, key?: string): unknown => {
    if (typeof value === "string") return edit(value, key);
    if (Array.isArray(value)) return value.map((v) => map(v, key));
    if (!value || typeof value !== "object") return value;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const name = edit(k);
      out[name] = name in out ? merge(out[name], map(v, key ?? k)) : map(v, key ?? k);
    }
    return out;
  };
  await change(path, (text) => `${JSON.stringify(map(JSON.parse(text)), null, 2)}\n`);
}

/** Files in prose outside `text/en` that name it, for a person to look at. */
async function proseMentions(name: string): Promise<void> {
  const prose = [join(root, "README.md"), ...(await walk(join(root, ".claude"), isProse)), ...(await siteFiles(isProse))];
  for (const path of prose) {
    const n = (await textOf(path)).match(named(name))?.length ?? 0;
    if (n) notes.push(`${rel(path)} names ${name} ${n} time${n === 1 ? "" : "s"}: prose, not changed.`);
  }
}

/** Wildcard entries (`### cost-*`, a ruling on `clue-discover-*`, a compound's `baseTagsStarting`) that cover one name and not the other. */
async function wildcards(): Promise<void> {
  const cover = (pattern: string, where: string) => {
    const [a, b] = [namePatternFits(pattern, from), namePatternFits(pattern, to)];
    if (a !== b) notes.push(`${where}: ${pattern} covers ${a ? from : to} but not ${a ? to : from}.`);
  };
  for (const path of await textFiles())
    for (const [, pattern] of (await textOf(path)).matchAll(/^#{2,3} (\S*\*\S*)$/gm)) cover(pattern, rel(path));
  for (const key of Object.keys(JSON.parse(await textOf(rulingsPath)))) if (key.includes("*")) cover(key, rel(rulingsPath));
  for (const path of await walk(join(srcDir, "compounds"), (p) => p.endsWith(".ts")))
    for (const [, start] of (await textOf(path)).matchAll(/baseTagsStarting\("([^"]+)"\)/g)) cover(`${start}*`, rel(path));
}

// ---------- a tag or a compound ----------

async function renameTag(): Promise<void> {
  const isTag = isBaseTagType(from);
  if (!isTag && !isCompoundTagType(from)) fail(`There is no tag or compound "${from}".`);
  if (isBaseTagType(to) || isCompoundTagType(to)) fail(`"${to}" is taken.`);
  if (isTag === to.startsWith("c-")) fail(isTag ? "A tag's name never starts with c-." : "A compound's name starts with c-.");
  if (isTag) {
    const { prefix, category } = placeOfBaseTag(from);
    if (to !== prefix && !to.startsWith(`${prefix}-`)) notes.push(`${to} doesn't start with its prefix ${prefix}: rename the prefix too (--prefix), or move the tag in src/tags/${category}.ts.`);
  }
  const swap = (text: string) => text.replace(named(from), to);
  for (const path of await walk(srcDir, (p) => p.endsWith(".ts") && !p.includes("/tagged-cards/"))) await change(path, swap);
  for (const path of await packFiles()) await change(path, (text) => text.replaceAll(`type: "${from}"`, `type: "${to}"`));
  for (const path of await textFiles()) await change(path, swap);
  await changeJson(rulingsPath, swap);
  await changeJson(allowPath, swap);
  await change(widgetsPath, swap);
  for (const path of await siteFiles(isCode)) await change(path, swap);
  await proseMentions(from);
  await wildcards();
}

// ---------- a prefix ----------

async function renamePrefix(): Promise<void> {
  const tags = baseTagTypes.filter((id) => placeOfBaseTag(id).prefix === from);
  if (!tags.length) fail(`There is no prefix "${from}".`);
  if (baseTagTypes.some((id) => placeOfBaseTag(id).prefix === to)) fail(`The prefix "${to}" is taken.`);
  const { category } = placeOfBaseTag(tags[0]);
  const key = /^[A-Za-z_$][\w$]*$/.test(to) ? to : JSON.stringify(to);
  const definition = new RegExp(`^( {2})(?:"${escape(from)}"|${escape(from)}): \\{`, "m");
  await change(join(srcDir, "tags", `${category}.ts`), (text) => {
    if (!definition.test(text)) fail(`Can't find the prefix ${from} in src/tags/${category}.ts.`);
    return text.replace(definition, `$1${key}: {`);
  });
  await change(join(root, "text", "en", `${category}.md`), (text) => text.replace(new RegExp(`^## ${escape(from)}$`, "m"), `## ${to}`));
  const innerList = new RegExp(`^( {2})(?:"${escape(from)}"|${escape(from)}): \\[`, "m");
  const innerPath = join(srcDir, "tags", "inner-prefixes.ts");
  if (innerList.test(await textOf(innerPath))) {
    await change(innerPath, (text) => text.replace(innerList, `$1${key}: [`));
    notes.push(`${rel(innerPath)}: the inner prefixes of ${to} start with ${from}-. Rename them with their tags, so each starts with ${to}-.`);
  }
  const keep = tags.filter((id) => id !== to && !id.startsWith(`${to}-`));
  if (keep.length) notes.push(`Tags still named after the old prefix: ${keep.join(", ")}. Rename each one with yarn rename.`);
  for (const k of Object.keys(JSON.parse(await textOf(rulingsPath)))) if (k.startsWith(from)) notes.push(`${rel(rulingsPath)} has rulings on ${k}.`);
}

// ---------- a parameter ----------

/** The `{ … }` that opens at `open`, as [start, end]. */
function braces(text: string, open: number): [number, number] {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) return [open, i + 1];
  }
  fail(`Unclosed { at ${open}.`);
}
const COMMENT = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;
/**
 * Renames the key of a parameter in an object written as code: `old:`, `"old":` or `"old?":`, a comment
 * before it or not. Words in a comment are left alone.
 */
function renameKey(object: string): string {
  const comments = [...object.matchAll(COMMENT)].map((m) => [m.index, m.index + m[0].length]);
  const key = new RegExp(`([{,](?:\\s|${COMMENT.source})*)(?:"${escape(from)}(\\??)"|${escape(from)})(\\s*:)`, "g");
  return object.replace(key, (whole: string, before: string, optional: string | undefined, colon: string, at: number) =>
    comments.some(([start, end]) => at >= start && at < end)
      ? whole
      : `${before}${optional ? `"${to}?"` : /^[A-Za-z_$][\w$]*$/.test(to) ? to : JSON.stringify(to)}${colon}`,
  );
}
/** Each `{ type: "<one of ids>", … }` in a file, its parameter renamed: a card's tag, or a compound's member with its `where` and `unless`. */
const inTagObjects = (text: string, ids: string[]): string =>
  text.replace(new RegExp(`\\{ type: "(?:${ids.map(escape).join("|")})"(?:[^{}]|\\{[^{}]*\\})*\\}`, "g"), renameKey);

/** The definition of a tag's parameters in its category file: the tag's own `{ … }`, or the shared one it names. */
function renameInDefinition(text: string, id: string): string {
  const head = `"${id}": `;
  const at = text.indexOf(head);
  if (at < 0) fail(`Can't find ${id} in its category file.`);
  let open = at + head.length;
  if (text[open] !== "{") {
    const shared = /^[A-Za-z_$][\w$]*/.exec(text.slice(open))?.[0];
    const definition = text.indexOf(`const ${shared} = defineParameters(`);
    if (!shared || definition < 0) fail(`Can't find the parameters of ${id}.`);
    open = text.indexOf("{", definition);
  }
  const [start, end] = braces(text, open);
  const block = text.slice(start, end);
  const renamed = renameKey(block);
  if (renamed === block) fail(`Can't find ${from} in the definition of ${id}.`);
  return text.slice(0, start) + renamed + text.slice(end);
}

interface Section {
  name: string;
  /** Its text before any `###`, its heading left out. */
  text: string;
  subs: { name: string; text: string }[];
  /** As read, for a section left as it was. */
  raw?: string;
}
/** `parameters.md` as its `##` sections, each with its `###` entries. */
function readSections(markdown: string): { head: string; sections: Section[] } {
  const [head, ...parts] = markdown.split(/^(?=## )/m);
  const sections = parts.map((raw): Section => {
    const [first, ...subParts] = raw.split(/^(?=### )/m);
    const [heading, ...text] = first.split("\n");
    const subs = subParts.map((s) => {
      const [h, ...t] = s.split("\n");
      return { name: h.slice(4).trim(), text: t.join("\n").trim() };
    });
    return { name: heading.slice(3).trim(), text: text.join("\n").trim(), subs, raw };
  });
  return { head, sections };
}
const writeSection = (s: Section): string =>
  s.raw ?? [`## ${s.name}`, "", s.text, "", ...s.subs.flatMap((sub) => [`### ${sub.name}`, "", sub.text, ""])].join("\n").replace(/\n\n\n+/g, "\n\n") + "\n";

/** Moves the words of the parameter for the renamed tags to `## <new>`, leaving those its other tags read. */
function moveWords(markdown: string, renamed: string[], others: string[]): string {
  const { head, sections } = readSections(markdown);
  const old = sections.find((s) => s.name === from);
  if (!old) {
    notes.push(`text/en/parameters.md has no ## ${from}: write ## ${to} there.`);
    return markdown;
  }
  const fits = (sub: { name: string }, ids: string[]) => ids.some((id) => namePatternFits(sub.name, id));
  const own = old.subs.filter((sub) => fits(sub, renamed));
  const readGeneral = renamed.filter((id) => !own.some((sub) => namePatternFits(sub.name, id)));
  let target = sections.find((s) => s.name === to);
  const isNew = !target;
  if (!others.length && !target) {
    // Nobody else takes it: the whole section is renamed.
    old.name = to;
    delete old.raw;
    target = old;
  } else {
    target ??= { name: to, text: "", subs: [] };
    delete target.raw;
    if (isNew && !own.length) target.text = old.text;
    else if (isNew && !readGeneral.length && own.length === 1 && !fits(own[0], others)) target.text = own[0].text;
    else {
      if (isNew) target.text = readGeneral.length ? old.text : "";
      else for (const id of readGeneral) if (old.text !== target.text) target.subs.push({ name: id, text: old.text });
      for (const sub of own) if (sub.text !== target.text) target.subs.push({ ...sub });
    }
    const kept = old.subs.filter((sub) => !own.includes(sub) || fits(sub, others));
    if (kept.length !== old.subs.length) [old.subs, old.raw] = [kept, undefined];
    if (!others.length) sections.splice(sections.indexOf(old), 1);
    else if (readGeneral.length)
      notes.push(
        `text/en/parameters.md: ## ${from} keeps its words for ${others.join(", ")}, and ## ${to} has a copy of them for ${readGeneral.join(", ")}. Check each says what it should.`,
      );
  }
  if (sections.includes(target)) sections.splice(sections.indexOf(target), 1);
  const after = sections.findIndex((s) => s.name.toLowerCase() > to.toLowerCase());
  sections.splice(after < 0 ? sections.length : after, 0, target);
  return `${(head + sections.map(writeSection).join("")).trimEnd()}\n`;
}

async function renameParameter(): Promise<void> {
  const takes = (id: BaseTagType, name: string) => name in placeOfBaseTag(id).parameters || `${name}?` in placeOfBaseTag(id).parameters;
  const all = baseTagTypes.filter((id) => takes(id, from));
  if (!all.length) fail(`No tag takes a parameter "${from}".`);
  for (const id of tagsAsked) if (!isBaseTagType(id) || !takes(id, from)) fail(`${id} doesn't take ${from}.`);
  const renamed = tagsAsked.length ? (tagsAsked as BaseTagType[]) : all;
  const others = all.filter((id) => !renamed.includes(id));
  const together = others.filter((id) => renamed.some((r) => placeOfBaseTag(r).parameters === placeOfBaseTag(id).parameters));
  if (together.length) fail(`${from} is defined once for ${[...renamed, ...together].join(", ")}: name them all, or give the tag its own definition first.`);
  for (const id of renamed) if (takes(id, to)) fail(`${id} already takes ${to}.`);

  const definitions = new Map(renamed.map((id) => [placeOfBaseTag(id).parameters, id]));
  for (const id of definitions.values()) await change(join(srcDir, "tags", `${placeOfBaseTag(id).category}.ts`), (text) => renameInDefinition(text, id));
  for (const path of await packFiles()) await change(path, (text) => inTagObjects(text, renamed));
  for (const path of await walk(join(srcDir, "compounds"), (p) => p.endsWith(".ts"))) await change(path, (text) => inTagObjects(text, renamed));

  const ids = renamed.map(escape).join("|");
  const asked = new RegExp(`((?:has|lacks)TagWhere\\(\\s*['"](?:${ids})['"]\\s*,\\s*)(\\{[^}]*\\})`, "g");
  for (const path of await siteFiles(isCode)) await change(path, (text) => text.replace(asked, (_m, call: string, object: string) => call + renameKey(object)));
  const inRule = new RegExp(`(?<![\\w-])((?:${ids})\\{[^}]*\\})`, "g");
  const renameInRule = (rule: string) => rule.replace(inRule, (whole) => whole.replace(new RegExp(`([{,]\\s*)${escape(from)}(\\s*:)`, "g"), `$1${to}$2`));
  await change(widgetsPath, renameInRule);

  // The words: the parameter's own, and the renamed tags' entries where they name it.
  await change(join(root, "text", "en", "parameters.md"), (text) => moveWords(text, renamed, others));
  for (const path of await textFiles()) {
    if (path.endsWith("parameters.md")) continue;
    await change(path, (text) => {
      let current = "";
      return text
        .split("\n")
        .map((line) => {
          if (/^#{2,3} /.test(line)) current = line.replace(/^#+ /, "");
          return renamed.some((id) => namePatternFits(current, id)) ? line.replaceAll(`\`${from}\``, `\`${to}\``) : line;
        })
        .join("\n");
    });
  }
  // Rulings on the renamed tags name it as `old: true`, `{old}` or `old`; any ruling may write `tag{old:…}`.
  const inRuling = new RegExp(`(?<![\\w-])${escape(from)}(?=\\s*[:=}])|(?<=\\{)${escape(from)}(?![\\w-])|(?<=\`)${escape(from)}(?=\`)`, "g");
  await changeJson(rulingsPath, (text, key) =>
    key && renamed.some((id) => namePatternFits(key, id)) ? renameInRule(text).replace(inRuling, to) : renameInRule(text),
  );
  const rulings = JSON.parse(await textOf(rulingsPath)) as Record<string, { rulings?: string[] }>;
  for (const [key, entry] of Object.entries(rulings))
    if (renamed.some((id) => namePatternFits(key, id)))
      for (const line of entry.rulings ?? []) {
        const at = line.search(named(from));
        if (at >= 0) notes.push(`${rel(rulingsPath)} on ${key} still says "${from}": ...${line.slice(Math.max(0, at - 50), at + 60)}...`);
      }
  if (others.length) notes.push(`${from} stays on ${others.join(", ")}.`);
}

// ---------- run ----------

/** The lines removed and added from one text to the other, by their longest common run of lines. */
function lineChanges(was: string[], is: string[]): { removed: string[]; added: string[] } {
  let start = 0;
  while (start < was.length && start < is.length && was[start] === is[start]) start++;
  let end = 0;
  while (end < was.length - start && end < is.length - start && was[was.length - 1 - end] === is[is.length - 1 - end]) end++;
  const [a, b] = [was.slice(start, was.length - end), is.slice(start, is.length - end)];
  const common = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
  const removed: string[] = [];
  const added: string[] = [];
  let [i, j] = [0, 0];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) [i, j] = [i + 1, j + 1];
    else if (j < b.length && (i === a.length || common[i][j + 1] >= common[i + 1][j])) added.push(b[j++]);
    else removed.push(a[i++]);
  }
  return { removed, added };
}

if (mode === "tag") await renameTag();
else if (mode === "prefix") await renamePrefix();
else await renameParameter();

if (!edits.size) fail("Nothing to change.");
for (const [path, { before, after }] of edits) {
  const { removed, added } = lineChanges(before.split("\n"), after.split("\n"));
  const changed = Math.max(removed.length, added.length);
  console.log(`${rel(path)}: ${changed} line${changed === 1 ? "" : "s"}`);
  if (write) continue;
  const show = (sign: string, lines: string[]) => lines.slice(0, 4).map((l) => `  ${sign} ${l.trim().slice(0, 150)}`);
  console.log([...show("-", removed), ...show("+", added)].join("\n"));
  if (changed > 4) console.log(`  ... and ${changed - 4} more`);
}
if (notes.length) console.log(`\nFor a person:\n${notes.map((n) => `  - ${n}`).join("\n")}`);
if (!write) console.log(`\n${edits.size} files would change. Run again with --write.`);
else {
  for (const [path, { after }] of edits) await writeFile(path, after);
  console.log(`\nWrote ${edits.size} files. Next: yarn build, yarn changes, then yarn release and yarn digest.`);
}
