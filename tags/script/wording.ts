/**
 * Cards worded like others but tagged apart: a phrase that nearly always comes with a tag ("you do not
 * succeed by at least N" → skill-value-succeed-by-or-more), on a card without that tag. A review aid,
 * not a lint: most hits are a more specific tag doing the same job, or the phrase in another sense.
 *
 *   node ./script/wording.ts [--pack <pack>] [--conf 0.85] [--support 4]
 *
 *   --pack      only cards of that pack (the phrases are learned from every card)
 *   --conf      how often the phrase has to come with the tag, among the card names using it
 *   --support   how many card names have to use the phrase
 *
 * Reads the BUILT corpus, so run `yarn build` first.
 */
import { flagValue, loadCorpus, type CorpusCard } from "./lib.ts";

const argv = process.argv.slice(2);
const onlyPack = flagValue(argv, "--pack");
const CONF = Number(flagValue(argv, "--conf") ?? 0.85);
const SUPPORT = Number(flagValue(argv, "--support") ?? 4);
/** Read off the text or stats, never written. */
const SKIP = /^(ability-|keyword-|action-bold-|skill-commit-|soak-)/;

const cards = (await loadCorpus({ derived: true })).filter((c) => !c.subtype && c.cardType !== "investigator");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Lowercase words, numbers as N, the card's own name as SELF; `|` where a phrase may not cross. */
const words = (c: CorpusCard) =>
  c.text
    .replace(/<[^>]+>/g, " ")
    .replace(new RegExp(escape(c.name), "g"), " SELF ")
    .replace(/\[\[|\]\]/g, "")
    .replace(/\d+|\bX\b/g, "N")
    .toLowerCase()
    .replace(/[^a-z[\]_ ]+/g, " | ")
    .split(/\s+/)
    .filter(Boolean);

const phrasesOf = new Map<CorpusCard, Set<string>>();
const tagsOf = new Map<CorpusCard, Set<string>>();
for (const c of cards) {
  const w = words(c);
  const phrases = new Set<string>();
  for (let n = 4; n <= 8; n++)
    for (let i = 0; i + n <= w.length; i++) {
      const g = w.slice(i, i + n);
      if (!g.includes("|")) phrases.add(g.join(" "));
    }
  phrasesOf.set(c, phrases);
  tagsOf.set(c, new Set(c.tags.map((t) => t.type).filter((t) => !SKIP.test(t))));
}

// Support and confidence count card names, so reprints and level variants don't outvote the rest.
const names = new Map<string, { phrases: Set<string>; tags: Set<string> }>();
for (const c of cards) {
  const e = names.get(c.name) ?? names.set(c.name, { phrases: new Set(), tags: new Set() }).get(c.name)!;
  for (const p of phrasesOf.get(c)!) e.phrases.add(p);
  for (const t of tagsOf.get(c)!) e.tags.add(t);
}
const usedBy = new Map<string, string[]>();
for (const [name, e] of names) for (const p of e.phrases) (usedBy.get(p) ?? usedBy.set(p, []).get(p)!).push(name);
const tagNames = new Map<string, number>();
for (const e of names.values()) for (const t of e.tags) tagNames.set(t, (tagNames.get(t) ?? 0) + 1);

/** phrase → the tags it comes with, and how often. */
const rules: { phrase: string; tag: string; conf: number; support: number }[] = [];
for (const [phrase, ns] of usedBy) {
  if (ns.length < SUPPORT) continue;
  const count = new Map<string, number>();
  for (const n of ns) for (const t of names.get(n)!.tags) count.set(t, (count.get(t) ?? 0) + 1);
  for (const [tag, k] of count) {
    const conf = k / ns.length;
    // well above how common the tag is anyway
    if (conf >= CONF && k < ns.length && conf / (tagNames.get(tag)! / names.size) >= 4)
      rules.push({ phrase, tag, conf, support: ns.length });
  }
}

const hits = new Map<string, { card: CorpusCard; tag: string; phrase: string; conf: number; support: number }>();
for (const c of cards) {
  if (onlyPack && c.pack !== onlyPack) continue;
  for (const r of rules) {
    if (tagsOf.get(c)!.has(r.tag) || !phrasesOf.get(c)!.has(r.phrase)) continue;
    const key = `${c.code} ${r.tag}`;
    const was = hits.get(key);
    if (!was || r.phrase.length > was.phrase.length) hits.set(key, { card: c, ...r });
  }
}
const list = [...hits.values()].sort((a, b) => a.tag.localeCompare(b.tag) || a.card.code.localeCompare(b.card.code));
let tag = "";
for (const h of list) {
  if (h.tag !== tag) console.log(`\n${(tag = h.tag)}`);
  console.log(`  ${h.card.code} ${h.card.name} [${h.card.pack}] — "${h.phrase}" (${Math.round(h.conf * 100)}% of ${h.support})`);
}
console.log(`\n${list.length} card/tag pair(s) to read.`);
