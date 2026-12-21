/**
 * The card lists of arkham.life's widgets, worked out here from the tags, without the site.
 *
 * `reference/widgets.json` has every list as reviewed: what the widget is for, its rule, and its cards.
 * arkham.life writes that file from its real widgets (`yarn widget-cards:accept` there) and checks them
 * against it. A rule is a BuildQL query that asks the tags with `ct`, run by the evaluator of the `ui`
 * package. It is asked of each form of a card on its own, as the widgets do: a customizable card as
 * printed or with one upgrade, and a card as the latest taboo list rewrites it.
 */
import { readFile, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { card as cardUtil, CardResolver, Product, type AhdbCard, type Card } from "@5argon/arkham-kohaku";
import { loadCorpus, referenceDir, root } from "./lib.ts";
import { entries, originalOf, type Entry } from "./release-data.ts";
import { passesToPartner } from "../src/query.ts";

// The ui package's source imports its own files as `.js`, for the sites' bundler.
registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith("./") && context.parentURL?.includes("/ui/src/")
      ? next(specifier.replace(/\.js$/, ".ts"), context)
      : next(specifier, context),
});
const { cardFields, compileBuildQl } = await import("../../ui/src/lib/buildql/query.ts");

export interface WidgetList {
  /** Whose page it is on, for an investigator's own widget, and the code of their parallel. */
  investigator?: string;
  parallel?: string;
  title?: string;
  /** The part of the widget's dropdown, out of the list before it. */
  choice?: string;
  /** Null when no query says the list: no tag changes it. */
  rule: string | null;
  /** A bonded card's tags count only when that card has the type and the traits the rule asks. */
  bonded?: "alike";
  cards: string[];
  /** The list when each card counts as the latest taboo list has it, if that differs. */
  taboo?: string[];
}
export interface Widget {
  id: string;
  title: string;
  /** What its investigator wants from these cards. */
  why?: string;
  lists: WidgetList[];
}

const WIDGETS = join(referenceDir, "widgets.json");
export const loadWidgets = async (): Promise<Widget[]> =>
  (JSON.parse(await readFile(WIDGETS, "utf8")) as { widgets: Widget[] }).widgets;

/** Writes the file the way arkham.life does: a list of codes on one line. */
export const saveWidgets = (widgets: Widget[]): Promise<void> =>
  writeFile(
    WIDGETS,
    `${JSON.stringify({ widgets }, null, 1).replace(/\[\s+("[^\]]*")\s+\]/g, (_, codes: string) => `[${codes.replace(/\s+/g, " ")}]`)}\n`,
  );

// ---------- cards ----------

const data = join(root, "..", "starter", "src", "lib", "data");
const all = new CardResolver(JSON.parse(await readFile(join(data, "cards.json"), "utf8")) as AhdbCard[]).allResolvedCards();
const byCode = new Map(all.map((c) => [c.code as string, c]));
export const cardOf = (code: string): Card | undefined => byCode.get(code);

/** The first printing of a card; a significant modified reprint (the 2026 Core Set's Machete) is a card
 *  of its own. */
function firstPrinting(card: Card): string {
  let at = card;
  while (at.duplicateOf && !cardUtil.isSignificantModifiedReprint(at)) {
    const next = byCode.get(at.duplicateOf);
    if (!next) return at.duplicateOf;
    at = next;
  }
  return at.code;
}
const RANK: Partial<Record<Product, number>> = { [Product.RevisedCoreSet]: 0, [Product.CoreSet]: 2 };
const rank = (c: Card): number => RANK[c.product] ?? 1;
/** Every player card once, as the printing arkham.life counts it under: the Revised Core Set's, else the
 *  lowest code outside the Core Set. */
export const pool: Card[] = [...Map.groupBy(all.filter((c) => c.cardType !== "investigator"), firstPrinting).values()]
  .map((printings) => [...printings].sort((a, b) => rank(a) - rank(b) || a.code.localeCompare(b.code))[0])
  .filter((c) => cardUtil.deckbuildingPlayerCardsFilter(c));

// ---------- the latest taboo list ----------

interface TabooList {
  date_start: string;
  cards: string | { code: string; exceptional?: boolean | number; deck_limit?: number; xp?: number }[];
}
const taboos = (JSON.parse(await readFile(join(data, "taboos.json"), "utf8")) as TabooList[]).sort((a, b) =>
  a.date_start.localeCompare(b.date_start),
);
const latest = taboos.at(-1)!.cards;
const canonical = new Map(all.map((c) => [c.code as string, firstPrinting(c)]));
const tabooChanges = new Map(
  (typeof latest === "string" ? (JSON.parse(latest) as Exclude<typeof latest, string>) : latest).map((c) => [canonical.get(c.code) ?? c.code, c]),
);

// ---------- forms ----------

type Tagged = { type: string; [parameter: string]: unknown };
/** A form of a card, with its tags, the boxes checked for it, and the cards bonded to it. */
interface Form {
  card: Card;
  boxes: number;
  tags: Tagged[];
  bonded: { card: Card; tags: Tagged[] }[];
}

/** Compounds have no parameters, so an id the parameters lack is one. */
const withIds = (ids: Iterable<string>, parameters: readonly Tagged[]): Tagged[] => {
  const known = new Set(parameters.map((t) => t.type));
  return [...parameters, ...[...ids].filter((id) => !known.has(id)).map((type) => ({ type }))];
};
const everyTag = (entry: Entry | undefined): Tagged[] =>
  entry ? withIds(entry.tags, entry.parameters as unknown as Tagged[]) : [];

/** The tags of a customizable card as printed, or with one upgrade. */
function tagsWith(entry: Entry, option?: number): Tagged[] {
  const upgrade = entry.upgrades.find((u) => u.option === option);
  const others = new Set(entry.upgrades.flatMap((u) => u.tags));
  for (const id of upgrade?.tags ?? []) others.delete(id);
  const parameters = (entry.parameters as unknown as Tagged[]).filter((t) => t.upgrade === undefined || t.upgrade === upgrade?.name);
  return withIds(entry.tags.filter((id) => !others.has(id)), parameters.filter((t) => !others.has(t.type)));
}

type Option = NonNullable<Card["customizationOptions"]>[number];
const withOption = (card: Card, { traits, tags, health, sanity }: Option): Card => ({
  ...card,
  traits: traits ? [...new Set([...(card.traits ?? []), ...traits])] : card.traits,
  tags: tags ? [...new Set([...(card.tags ?? []), ...tags])] : card.tags,
  health: health ? (card.health ?? 0) + health : card.health,
  sanity: sanity ? (card.sanity ?? 0) + sanity : card.sanity,
});


function formsOf(card: Card): { printed: Form[]; taboo: Form | null } {
  const entry = entries.get(card.code);
  // A deck with a card has the cards bonded to it too.
  const bonded = (card.bondedCardsCardCodes ?? []).flatMap((code) => {
    const other = byCode.get(code);
    return other ? [{ card: other, tags: everyTag(entries.get(code)).filter((t) => passesToPartner(t.type)) }] : [];
  });
  const printed: Form[] = [];
  if (card.customizationOptions && entry) {
    printed.push({ card, boxes: 0, tags: tagsWith(entry), bonded });
    card.customizationOptions.forEach((option, i) => {
      if (option.xp) printed.push({ card: withOption(card, option), boxes: option.xp, tags: tagsWith(entry, i), bonded });
    });
  } else {
    printed.push({ card, boxes: 0, tags: everyTag(entry), bonded });
  }
  const change = tabooChanges.get(canonical.get(card.code) ?? card.code);
  if (!change && !entry?.taboo) return { printed, taboo: null };
  const tabooed = {
    ...card,
    ...(change?.exceptional !== undefined ? { exceptional: Boolean(change.exceptional) } : {}),
    ...(typeof change?.deck_limit === "number" ? { deckLimit: change.deck_limit } : {}),
  };
  const tags = entry?.taboo
    ? withIds(entry.taboo.tags, entry.taboo.parameters as unknown as Tagged[])
    : everyTag(entry).filter((t) => t.upgrade === undefined);
  return { printed, taboo: { card: tabooed, boxes: 0, tags, bonded } };
}
const forms = new Map(pool.map((c) => [c.code as string, formsOf(c)]));

// ---------- what an investigator can take ----------

const texts = new Map((await loadCorpus()).map((c) => [originalOf(c.code), c.text]));
for (const c of pool) texts.set(c.code, texts.get(c.code) ?? texts.get(originalOf(c.code)) ?? "");
/** A customizable card's level is at most this, however many boxes. */
const MAX_LEVEL = 5;
/** The form as a deck may hold it: at each level it can be, and beside an upgrade whose trait or tag can
 *  be what lets it in. */
function inDecks({ card: form, boxes }: Form): Card[] {
  // The card database's text is stripped, and Akachi Onyele's deckbuilding reads "Uses (4 charges)".
  const card = { ...form, text: texts.get(form.code) ?? form.text };
  const options = card.customizationOptions;
  if (!options) return [card];
  const builds = [{ card, boxes }, ...options.filter((o) => o.traits || o.tags).map((o) => ({ card: withOption(card, o), boxes: boxes + o.xp }))];
  return builds.flatMap((build) => {
    const min = Math.ceil(build.boxes / 2);
    return Array.from({ length: Math.max(0, MAX_LEVEL - min + 1) }, (_, i) => ({ ...build.card, customizationOptions: undefined, xp: min + i }));
  });
}
const access = new Map<string, Map<Form, boolean>>();
function canTake(investigator: string, form: Form): boolean {
  const known = access.get(investigator) ?? access.set(investigator, new Map()).get(investigator)!;
  let can = known.get(form);
  if (can === undefined) {
    const by = byCode.get(investigator);
    can = !!by && inDecks(form).some((c) => cardUtil.canUseWithMetaExpansion(by, {}, c));
    known.set(form, can);
  }
  return can;
}

// ---------- the rules ----------

let asked: Form;
let askedTags: Tagged[];
const fields = cardFields({ tags: () => askedTags, access: (_, investigator) => canTake(investigator, asked) });
type Test = (card: Card) => boolean;

function meets(test: Test, form: Form, bonded: WidgetList["bonded"]): boolean {
  asked = form;
  askedTags = bonded ? form.tags : [...form.tags, ...form.bonded.flatMap((b) => b.tags)];
  if (test(form.card)) return true;
  if (!bonded) return false;
  return form.bonded.some((b) => {
    askedTags = b.tags;
    return test(form.card) && test({ ...form.card, cardType: b.card.cardType, traits: b.card.traits });
  });
}

/** The cards a rule finds among `cards`, as printed or as the latest taboo list has them. */
function find({ rule, bonded }: { rule: string; bonded?: "alike" }, cards: string[], taboo: boolean): string[] {
  const compiled = compileBuildQl(rule, fields);
  if ("error" in compiled) throw new Error(`can't read the rule ${rule}: ${JSON.stringify(compiled.error)}`);
  return cards.filter((code) => {
    const { printed, taboo: rewritten } = forms.get(code)!;
    const asked = taboo && rewritten ? [rewritten, ...printed.slice(1)] : printed;
    return asked.some((form) => meets(compiled.test, form, bonded));
  });
}

const codes = pool.map((c) => c.code as string).sort();

/** Every widget's lists as the tags now give them. A list no query says stays as reviewed. */
export function currentLists(widgets: Widget[]): Widget[] {
  return widgets.map((w) => {
    let whole: Pick<WidgetList, "cards" | "taboo"> = { cards: codes };
    return {
      ...w,
      lists: w.lists.map((list) => {
        const { taboo: _, ...rest } = list;
        const from = list.choice ? whole : { cards: codes };
        const cards = list.rule === null ? list.cards : find({ ...list, rule: list.rule }, from.cards, false);
        const taboo = list.rule === null ? (list.taboo ?? cards) : find({ ...list, rule: list.rule }, from.taboo ?? from.cards, true);
        const now = { ...rest, cards, ...(taboo.join() === cards.join() ? {} : { taboo }) };
        if (!list.choice) whole = now;
        return now;
      }),
    };
  });
}

/** The ids a rule asks. */
export const asksTags = (rule: string | null): string[] =>
  rule === null ? [] : [...rule.matchAll(/\bct [=!?]+ (\[[^\]]*\]|"[^"]*")/g)].flatMap((m) => [...m[1].matchAll(/"([^"{]+)[^"]*"/g)].map((v) => v[1]));
