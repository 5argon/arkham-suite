/**
 * lint-tags — deterministic checks for the mechanically-detectable tagging conventions
 * (reference/rulings.json holds the judgment-side rulings); an agent/human adjudicates each flag.
 *
 * Usage:
 *   node script/lint-tags.ts [--pack <pack>]
 *
 *   --pack <pack>   only report findings on cards of that pack (corpus-wide checks like
 *                   twin-divergence still consider all packs, but only report groups that
 *                   touch the pack)
 *
 * Severities: ERROR = violates a hard convention; WARN = needs adjudication (note why when it is right, as
 * below); INFO = FYI, never fails the run.
 * Exit code 1 when any ERROR or WARN remains.
 *
 * A WARN that is right as it is takes a `note` saying why: on the tag it is about (`{ type: "action-bold-evade",
 * note: "…" }`), on the card when it is about the whole card, or on a compound's member. The scripts print the
 * note wherever the card shows, so whoever tags a card like it reads the reason.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { compoundTags, innerPrefixes, isBaseTagType, isCompoundTagType, memberMatches, namePatternFits, parameterText, placeOfBaseTag, plainText, tagCategories, baseTagTypes, type BaseTag as TypedTag } from "../src/index.ts";
import { deriveTags, isReadOffText } from "../src/derived.ts";
import { changedText, flagValue, loadCardNames, loadCardText, loadCorpus, loadParameterTexts, loadRulings, loadTexts, noteOf, root, type CorpusCard as Card, type CorpusTag as Tag } from "./lib.ts";
import { entries } from "./release-data.ts";

// ---------- args ----------
const argv = process.argv.slice(2);
const onlyPack = flagValue(argv, "--pack");

const corpus = await loadCorpus();

// ---------- findings ----------
type Level = "ERROR" | "WARN" | "INFO";
const findings: { level: Level; rule: string; card?: Card; msg: string }[] = [];
let noted = 0;
/** `about`: the tags a WARN is about, one of which can carry the note that answers it; without it, the card's note does. */
function report(level: Level, rule: string, card: Card | undefined, msg: string, about?: Tag[]) {
  if (card && onlyPack && card.pack !== onlyPack) return;
  if (level === "WARN" && card && (about ? about.some((t) => noteOf(card, t) !== undefined) : card.note !== undefined)) {
    noted++;
    return;
  }
  findings.push({ level, rule, card, msg });
}
const has = (c: Card, pred: (t: Tag) => boolean) => c.tags.some(pred);
const typeIs = (prefix: string) => (t: Tag) => t.type.startsWith(prefix);
const typeEq = (id: string) => (t: Tag) => t.type === id;

const cardText = await loadCardText();
const cardNames = await loadCardNames();

// ---------- per-card checks ----------
for (const c of corpus) {
  const text = c.text ?? "";

  // weakness-tagged: weaknesses (signature, bonded, basic) are never tagged, so none of the
  // checks below apply to them
  if (c.subtype) {
    if (c.tags.length) report("ERROR", "weakness-tagged", c, `${c.subtype} card carries ${c.tags.length} tag(s) — weaknesses stay untagged`);
    continue;
  }

  // untagged: a card whose text says more than its keywords has a tag beyond those the text decides
  const beyondKeywords = text.replace(/(^|\n|\. ?)(Fast|Permanent|Exceptional|Myriad|Researched|Starting|Reward|Advanced|Bonded \([^)]*\))\.(?= |\n|$)/g, "$1").trim();
  if (beyondKeywords && !c.tags.some((t) => !isReadOffText(t.type)))
    report("WARN", "untagged", c, "has text and no tags: tag it, or note on the card why no tag says what it does");

  // text-tags: the tags the text decides (src/derived.ts) are written, as printed and under the taboo
  // list; text-tags-extra: one of those kinds the text doesn't give, noted for an ability that performs
  // an action without the bold word (Doppelgänger)
  const forms = [{ text, tags: c.tags, upgrades: c.upgrades, under: "" }];
  if (c.taboo && !("same" in c.taboo)) forms.push({ text: c.taboo.text, tags: c.taboo.tags as Tag[], upgrades: c.taboo.upgrades ?? c.upgrades, under: " under the taboo list" });
  for (const form of forms) {
    const read = deriveTags({ ...c, ...form } as never) as Tag[];
    const same = (a: Tag, b: Tag) => a.type === b.type && a.upgrade === b.upgrade;
    const plain = (t: Tag) => JSON.stringify(t, Object.keys(t).sort());
    // A bold action can be on two abilities (Isabelle's Twin .45s fights from an action and a reaction).
    const unread = form.tags.filter((t) => !read.some((d) => plain(d) === plain(t)));
    for (const d of read.filter((d) => !form.tags.some((t) => plain(t) === plain(d)))) {
      const w = unread.find((t) => same(t, d));
      if (!w) report("ERROR", "text-tags", c, `the text gives ${plain(d)}${form.under}: write it`);
      else report("ERROR", "text-tags", c, `${plain(w)}${form.under} should be ${plain(d)}, as the text says`);
    }
    for (const t of form.tags)
      if (isReadOffText(t.type) && !read.some((d) => same(t, d)))
        report("WARN", "text-tags-extra", c, `${plain(t)}${form.under} isn't in the text: drop it${t.type.startsWith("action-bold-") ? ", or note on it why the ability performs the action without the bold word" : ""}`, [t]);
  }

  // text-drift: the card database words the card differently now (an erratum, a reprint's fix, a
  // typo) — read the new text, then `yarn sync-text --write` takes it
  if (changedText(c.text, cardText.get(c.code)))
    report("WARN", "text-drift", c, "the card database words this card differently now: re-read its tags, then `yarn sync-text --write`");

  // upgrade-name: a tag's `upgrade` names one on the card's upgrade sheet
  for (const t of c.tags)
    if (t.upgrade && !c.upgrades?.some((u) => u.name === t.upgrade))
      report("ERROR", "upgrade-name", c, `${t.type} names the upgrade ${JSON.stringify(t.upgrade)}, which the card doesn't have`);

  // dup-identical: two byte-identical tags carry no information (ledger: dedup convention)
  const seen = new Set<string>();
  for (const t of c.tags) {
    const k = JSON.stringify(t, Object.keys(t).sort());
    if (seen.has(k)) report("ERROR", "dup-identical", c, `duplicate identical tag ${k}`);
    seen.add(k);
  }

  // dynamic-sentinel: variable amounts are "dynamic", never -1
  for (const t of c.tags) {
    for (const [k, v] of Object.entries(t)) {
      if (v === -1) report("ERROR", "dynamic-sentinel", c, `${t.type}.${k} = -1 (use "dynamic")`);
    }
  }

  // ammo-charge: guns spend ammo, not charges
  const usesAmmo = /uses\s*\((?:\d+|x)\s+ammo\)/i.test(text) || /\bammo\b/i.test(text);
  if (has(c, typeEq("cost-action-spend-charge")) && usesAmmo)
    report("ERROR", "ammo-charge", c, "spends charge but text says ammo → cost-action-spend-ammo");
  if (has(c, typeEq("cost-action-spend-ammo")) && !usesAmmo)
    report("WARN", "ammo-charge", c, "cost-action-spend-ammo but no 'ammo' in text");

  // replenish-cap: uses-replenish requires an explicit cap; 'replenish' text requires the tag
  const saysReplenish = /replenish/i.test(text);
  const hasLimit = /limit\b/i.test(text);
  if (has(c, typeEq("uses-replenish")) && !saysReplenish && !hasLimit)
    report("WARN", "replenish-cap", c, "uses-replenish but no 'replenish'/'Limit' in text (uncapped self-refund → uses-self-place)", c.tags.filter(typeEq("uses-replenish")));
  // replenishing another card's uses is uses-support-* with replenish (Wicked Athame, Luke Robinson)
  if (saysReplenish && !has(c, typeEq("uses-replenish")) && !has(c, (t) => t.type.startsWith("uses-support-") && t.replenish === true))
    report("WARN", "replenish-cap", c, "'replenish' in text but no uses-replenish tag, nor uses-support-* with replenish");


  // margin-rider: 'succeed by N' riders get skill-value-* ONLY. The printed text and every upgrade are
  // clauses of their own, so only tags of the same one count.
  // A success that gives one thing, and more instead when it succeeds by a margin (Deduction: "2 instead if you
  // succeed by 2 or more"), has both rightly.
  for (const upgrade of new Set(c.tags.map((t) => t.upgrade))) {
    const clause = (pred: (t: Tag) => boolean) => has(c, (t) => t.upgrade === upgrade && pred(t));
    const clauseText = upgrade ? (c.upgrades?.find((u) => u.name === upgrade)?.text ?? "") : text;
    const insteadByMargin = /\binstead\b[^.]*\bsucceed[a-z]* by \d+ or more|\bsucceed[a-z]* by \d+ or more[^.]*\binstead\b/i.test(clauseText);
    const margins = (prefix: string) => c.tags.filter((t) => t.upgrade === upgrade && t.type.startsWith(prefix));
    if (clause(typeIs("skill-value-succeed-by")) && clause(typeIs("skill-test-condition-successful")) && !insteadByMargin)
      report("WARN", "margin-rider", c, "skill-value-succeed-by-* alongside skill-test-condition-successful* (margin-only riders get skill-value only)", margins("skill-value-succeed-by"));
    if (clause(typeIs("skill-value-fail-by")) && clause(typeEq("skill-test-condition-fail")))
      report("WARN", "margin-rider", c, "skill-value-fail-by-* alongside skill-test-condition-fail", margins("skill-value-fail-by"));
  }

  // success-variant: one success clause gets ONE of skill-test-condition-successful /
  // -during-an-attack / -during-an-evade — both together is usually the same clause tagged twice
  // (note on one of them for cards with genuinely separate clauses)
  if (
    has(c, typeEq("skill-test-condition-successful")) &&
    has(c, (t) => /^skill-test-condition-successful-during-an-(attack|evade)$/.test(t.type))
  )
    report("WARN", "success-variant", c, "skill-test-condition-successful alongside a -during-an-attack/-evade variant — one clause gets one variant");

  // shared-pool: "tokens on this card may be spent as if they were on <other assets>" is a pool
  // — uses-support-*{supportType:"pool"}, never "move" (nothing is relocated)
  if (/spent as if (they|it) were (\w+ )*on /i.test(text) && !has(c, (t) => t.type.startsWith("uses-support-") && t.supportType === "pool"))
    report("WARN", "shared-pool", c, "'may be spent as if they were on …' but no uses-support-*{supportType:\"pool\"}");

  // own-action-defeat: defeat riders on the card's own attack don't get the persistent window
  if (has(c, typeEq("timing-after-defeat-enemy")) && (has(c, typeEq("action-bold-fight")) || /\bFight\./.test(text)))
    report("WARN", "own-action-defeat", c, "timing-after-defeat-enemy on a card with its own Fight — own-action riders don't get the window");

  // trait-restriction-args: Weakness/Elite are not traits; bare tag is banned
  for (const t of c.tags.filter(typeEq("target-enemy-trait"))) {
    const trait = String(t.trait ?? "");
    if (!trait) report("ERROR", "trait-restriction-args", c, "target-enemy-trait with no trait arg");
    else if (/^(elite|weakness)$/i.test(trait))
      report("ERROR", "trait-restriction-args", c, `target-enemy-trait trait '${trait}' — use target-enemy-non-elite, target-enemy-elite-weaker or target-enemy-non-weakness`);
  }

  // "Roland Banks deck only." names an investigator, "[[Miskatonic]], [[Scholar]] deck only." traits
  const deckOnly = /^(.*) deck only\./m.exec(text);
  const restriction = deckOnly?.[1].includes("[[") ? "investigator-trait-restriction" : "investigator-restriction";
  if (deckOnly && !has(c, typeEq(restriction)))
    report("WARN", "deck-only", c, `'deck only.' in text but no ${restriction} tag`);

  // chaos-downside: reveal-window cards with a symbol penalty need a chaos-downside-* tag
  const st3 = c.tags.filter(typeEq("timing-skill-st3-reveal-chaos-token"));
  if (
    st3.length &&
    /\[(skull|cultist|tablet|elder_thing|auto_?fail)\]/i.test(text) &&
    /(lose|discard|take \d+ (damage|horror)|deal \d+ (damage|horror) to your|automatically fail)/i.test(text) &&
    !has(c, typeIs("chaos-downside-")) &&
    !has(c, typeIs("chaos-reveal-payoff"))
  )
    report("WARN", "chaos-downside", c, "reveal window + symbol penalty text but no chaos-downside-* tag", st3);

  // manual-reveal-st3: st3 is a SKILL-TEST step (ST.3); a pure manual-reveal gamble happens
  // outside any test
  if (has(c, typeEq("chaos-reveal-manual")) && has(c, typeEq("timing-skill-st3-reveal-chaos-token")))
    report("WARN", "manual-reveal-st3", c, "chaos-reveal-manual + timing-skill-st3 — manual gambles are not skill tests; keep st3 only if the card ALSO interacts with in-test reveals", st3);

  // both-values: same tag type+action with two different numeric values — right for 'N or M instead'
  // replacements, which the text says, a bug for equal-increment additives (collapse to ceiling — Enchanted
  // Blade class). What an upgrade raises a value to stands beside the printed value. Two values the text gives
  // another way (two separate abilities, a choice of modes) take a note on one of the tags.
  const saysInstead = /\d[^.]*?\binstead\b|\binstead\b[^.]*?\d/i.test(text);
  const byTypeAction = new Map<string, Set<number>>();
  for (const t of c.tags) {
    // A margin threshold is a condition, not an amount: Cheap Shot's "succeed by 1 / by 3" are two.
    if (typeof t.value !== "number" || t.upgrade || t.type.startsWith("skill-value-")) continue;
    const k = `${t.type}|${t.action ?? ""}`;
    (byTypeAction.get(k) ?? byTypeAction.set(k, new Set()).get(k)!).add(t.value);
  }
  for (const [k, vals] of byTypeAction) {
    if (vals.size > 1 && !saysInstead)
      report(
        "WARN",
        "both-values",
        c,
        `${k.split("|")[0]} has values {${[...vals].sort().join(",")}} — legit if 'N or M instead' replacement; a bug if additive (→ single ceiling)`,
        c.tags.filter((t) => !t.upgrade && `${t.type}|${t.action ?? ""}` === k),
      );
  }

}

// ---------- twin divergence (corpus-wide; the level-variant drift class) ----------
const byName = new Map<string, Card[]>();
for (const c of corpus) (byName.get(c.name) ?? byName.set(c.name, []).get(c.name)!).push(c);
for (const [name, group] of byName) {
  if (group.length < 2) continue;
  if (onlyPack && !group.some((c) => c.pack === onlyPack)) continue;
  // identical text ⇒ tags must match exactly (ERROR, per same-text subgroup); different
  // text (level variants) ⇒ report drift as INFO (may be a legit level difference).
  const tagSet = (c: Card) => new Set(c.tags.map((t) => JSON.stringify(t, Object.keys(t).sort())));
  const setsDiffer = (cards: Card[]) => {
    const base = tagSet(cards[0]);
    return cards.some((c) => {
      const s = tagSet(c);
      return s.size !== base.size || [...s].some((t) => !base.has(t));
    });
  };
  const detail = (cards: Card[]) =>
    cards
      .map((c) => `${c.code}[${c.pack}${c.level !== undefined ? ` L${c.level}` : ""}]: ${[...tagSet(c)].sort().join(" ")}`)
      .join("\n      ");
  const byText = new Map<string, Card[]>();
  for (const c of group) (byText.get(c.text) ?? byText.set(c.text, []).get(c.text)!).push(c);
  for (const sub of byText.values()) {
    if (sub.length >= 2 && setsDiffer(sub))
      report("ERROR", "twins", sub[0], `'${name}' SAME text but different tags:\n      ${detail(sub)}`);
  }
  if (byText.size > 1 && setsDiffer(group))
    report("INFO", "twins", group[0], `'${name}' variants' tags diverge (may be a legit level difference — verify):\n      ${detail(group)}`);
}

// ---------- singleton tags (corpus-wide INFO — creative-invention review list) ----------
const memberCount = new Map<string, Card[]>();
for (const c of corpus) for (const t of c.tags) (memberCount.get(t.type) ?? memberCount.set(t.type, []).get(t.type)!).push(c);
const singletons = [...memberCount.entries()].filter(([, cs]) => cs.length === 1);
if (!onlyPack && singletons.length)
  findings.push({
    level: "INFO",
    rule: "singleton-tags",
    msg: `${singletons.length} tags with exactly ONE member (fine, but each first application deserved scrutiny): ${singletons.map(([t, cs]) => `${t}→${cs[0].code}`).join(", ")}`,
  });

// ---------- compound members matching no card (a dead where-filter or an emptied tag) ----------
for (const ct of compoundTags) {
  for (const m of ct.tags) {
    const key = `${ct.type}:${typeof m === "string" ? m : JSON.stringify(m)}`;
    if (corpus.some((c) => c.tags.some((t) => memberMatches(m, t as TypedTag, c.tags as TypedTag[])))) continue;
    if (typeof m !== "string" && m.note !== undefined) noted++;
    else if (!onlyPack) findings.push({ level: "WARN", rule: "compound-dead-member", msg: `${key} matches no card — drop the member or fix the filter, or note on it why it waits` });
  }
}

// ---------- the words about the parameters ----------
if (!onlyPack) {
  const texts = await loadParameterTexts();
  const wrong = (msg: string) => findings.push({ level: "ERROR", rule: "parameter-texts", msg: `text/en/parameters.md ${msg}` });
  const taking = new Map<string, string[]>();
  for (const id of baseTagTypes) {
    for (const key of Object.keys(placeOfBaseTag(id).parameters)) {
      const name = key.replace(/\?$/, "");
      taking.set(name, [...(taking.get(name) ?? []), id]);
      if (!parameterText(texts, name, id)) wrong(`says nothing of "${name}" (${id})`);
    }
  }
  for (const [name, { on }] of Object.entries(texts)) {
    // Any tag of a customizable card can name the upgrade that gives it.
    if (!taking.has(name) && name !== "upgrade") wrong(`explains "${name}", which no tag takes`);
    for (const pattern of Object.keys(on)) {
      if (!taking.get(name)?.some((id) => namePatternFits(pattern, id))) wrong(`explains "${name}" on ${pattern}, which fits no tag that takes it`);
    }
  }
}

// ---------- texts: text/en has words for everything, about cards that fit, in the site's style ----------
if (!onlyPack) {
  const { categories } = await loadTexts();
  const ids = [...baseTagTypes, ...compoundTags.map((c) => c.type)] as string[];
  const exists = (id: string) => (id.includes("*") ? ids.some((x) => namePatternFits(id, x)) : ids.includes(id));
  const carriers = new Map<string, Set<string>>();
  for (const [code, entry] of entries) for (const id of entry.tags) (carriers.get(id) ?? carriers.set(id, new Set()).get(id)!).add(code);
  const nameOf = new Map(corpus.map((c) => [c.code, c.name]));
  // a condition names a tag or a compound, and no compound leads back to itself through conditions
  const conditionsOf = (c: (typeof compoundTags)[number]): string[] => [
    ...c.tags.flatMap((m) => (typeof m === "string" ? [] : [...(m.onlyWith ?? [])])),
    ...(c.onlyWith ?? []),
    ...(c.notWith ?? []),
  ];
  for (const c of compoundTags) {
    for (const id of conditionsOf(c)) {
      if (!isBaseTagType(id) && !isCompoundTagType(id)) findings.push({ level: "ERROR", rule: "compound-condition", msg: `src/compounds/${c.category}.ts ${c.type} has a condition on ${id}, which is no tag or compound` });
    }
  }
  const leadsBack = (from: string, seen: string[]): string[] | undefined => {
    const c = compoundTags.find((x) => x.type === from);
    for (const next of c ? conditionsOf(c).filter(isCompoundTagType) : []) {
      if (next === seen[0]) return [...seen, next];
      if (!seen.includes(next)) {
        const loop = leadsBack(next, [...seen, next]);
        if (loop) return loop;
      }
    }
    return undefined;
  };
  for (const c of compoundTags) {
    const loop = leadsBack(c.type, [c.type]);
    if (loop && loop[0] === c.type && [...loop].sort()[0] === c.type) findings.push({ level: "ERROR", rule: "compound-loop", msg: `src/compounds/${c.category}.ts ${loop.join(" -> ")}: a compound's conditions lead back to it` });
  }

  for (const [prefix, list] of Object.entries(innerPrefixes) as [string, readonly string[]][]) {
    const at = "src/tags/inner-prefixes.ts";
    for (const id of list) {
      const members = baseTagTypes.filter((tag) => placeOfBaseTag(tag).prefix === prefix && tag.startsWith(`${id}-`));
      if (members.length < 2) findings.push({ level: "WARN", rule: "inner-prefix", msg: `${at} ${id} has ${members.length} tag(s): an inner prefix gathers two or more` });
      const outer = list.find((other) => other !== id && id.startsWith(`${other}-`));
      if (outer) findings.push({ level: "ERROR", rule: "inner-prefix", msg: `${at} ${id} is inside ${outer}: an inner prefix holds no other` });
    }
  }
  for (const [category, text] of Object.entries(categories)) {
    const at = `text/en/${category}.md`;
    const flag = (level: Level, rule: string, msg: string) => findings.push({ level, rule, msg: `${at} ${msg}` });
    const prefixes = tagCategories[category as keyof typeof tagCategories] as Record<string, Record<string, unknown>>;
    const wanted = [...compoundTags.filter((c) => c.category === category).map((c) => c.type as string), ...Object.values(prefixes).flatMap((p) => Object.keys(p))];
    if (!text.name || !text.short) flag("WARN", "text-missing", "has no name or no words for the category");
    for (const p of Object.keys(prefixes)) if (!text.prefixes[p]?.short) flag("WARN", "text-missing", `has no words for the prefix ${p}`);
    for (const id of wanted) if (!text.tags[id]?.short) flag("WARN", "text-missing", `has no words for ${id}`);
    for (const id of Object.keys(text.tags)) if (!wanted.includes(id) && !(id.includes("*") && exists(id))) flag("ERROR", "text-unknown", `describes ${id}, which is not in src/tags/${category}.ts or src/compounds/${category}.ts`);
    for (const p of Object.keys(text.prefixes)) if (!prefixes[p]) flag("ERROR", "text-unknown", `describes the prefix ${p}, which is not in src/tags/${category}.ts`);
    // an inner prefix's words are its `### <inner prefix>-*` section, and such a section is only for one
    const inner = Object.entries(innerPrefixes).flatMap(([prefix, list]) => (prefix in prefixes ? (list as readonly string[]) : []));
    for (const id of inner) if (!text.tags[`${id}-*`]?.short) flag("WARN", "text-missing", `has no words for the inner prefix ${id}-*`);
    for (const id of Object.keys(text.tags)) if (id.endsWith("-*") && !inner.includes(id.slice(0, -2))) flag("ERROR", "text-unknown", `describes ${id}, which is no inner prefix in src/tags/inner-prefixes.ts`);

    const parts: [string, { short: string; long: string }][] = [[category, text], ...Object.entries(text.prefixes), ...Object.entries(text.tags)];
    for (const [id, { short, long }] of parts) {
      const words = `${short}\n\n${long}`;
      // a card keeps the characters of its own name
      const odd = /.{0,30}[—–…“”‘’].{0,30}/.exec(words.replace(/\[[^\][]+\]\(\/card\/\w+\)/g, "CARD"));
      if (odd) flag("ERROR", "text-style", `${id} has a dash, dots or quotes the sites don't use: ${odd[0]}`);
      for (const [, name] of words.matchAll(/`([a-z]+(?:-[a-z0-9]+)+(?:-\*)?|[a-z]+-\*)`/g)) if (!exists(name)) flag("ERROR", "text-names", `${id} names ${name}, which is no tag or compound`);
      for (const [, name, code] of words.matchAll(/\[([^\][]+)\]\(\/card\/(\w+)\)/g)) {
        const card = nameOf.get(code) ?? cardNames.get(code);
        if (!card) flag("ERROR", "text-cards", `${id} links ${name} to ${code}, which is no player card`);
        else if (plainText(name).replace(/ \(\d\)$/, "") !== card) flag("ERROR", "text-cards", `${id} links ${name} to ${code}, which is ${card}`);
      }
      // an example of a tag carries it
      for (const [, examples] of short.matchAll(/\(e\.g\. (.+?\))\)/g))
        for (const [, name, code] of examples.matchAll(/\[([^\][]+)\]\(\/card\/(\w+)\)/g))
          if (ids.includes(id) && !carriers.get(id)?.has(code)) flag("ERROR", "text-examples", `${id} gives ${name} (${code}) as an example, which doesn't have it`);
    }
  }

  // ruling-keys, skill-ids: every id the rulings and the tagging skill name still exists
  for (const key of (await loadRulings()).keys)
    if (!exists(key)) findings.push({ level: "ERROR", rule: "ruling-keys", msg: `reference/rulings.json ${key} is no tag or compound (renamed?)` });
  const skill = await readFile(join(root, ".claude", "skills", "tag-cards", "SKILL.md"), "utf8");
  const prefixes = [...Object.values(tagCategories).flatMap((t) => Object.keys(t)), "c"];
  for (const [, id] of skill.matchAll(/`([a-z]+(?:-[a-z0-9]+)+(?:-\*)?)(?:\{[^`]*)?`/g))
    if (prefixes.some((p) => id.startsWith(`${p}-`)) && !exists(id))
      findings.push({ level: "ERROR", rule: "skill-ids", msg: `the tag-cards skill names ${id}, which is no tag or compound` });

  // unused tags: defined but on no card (framework slots are expected here)
  const used = new Set(corpus.flatMap((c) => c.tags.map((t) => t.type)));
  const unused = baseTagTypes.filter((id) => !used.has(id));
  if (unused.length)
    findings.push({ level: "INFO", rule: "unused-tags", msg: `${unused.length} defined tags on no card: ${unused.join(", ")}` });
}

// ---------- print ----------
const order: Level[] = ["ERROR", "WARN", "INFO"];
for (const level of order) {
  for (const f of findings.filter((f) => f.level === level)) {
    const where = f.card ? ` ${f.card.name} (${f.card.code}) [${f.card.pack}]` : "";
    console.log(`${level} ${f.rule}:${where} ${f.msg}`);
  }
}
const errors = findings.filter((f) => f.level === "ERROR").length;
const warns = findings.filter((f) => f.level === "WARN").length;
console.log(
  `\n${errors} error(s), ${warns} warning(s), ${findings.filter((f) => f.level === "INFO").length} info, ${noted} noted${onlyPack ? ` (pack: ${onlyPack})` : ""} across ${corpus.length} cards`,
);
if (errors || warns) process.exitCode = 1;
