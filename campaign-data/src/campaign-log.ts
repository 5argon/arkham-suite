/**
 * Typed accessor over the per-campaign log data (inlined in `./generated`).
 * The library consumes kohaku's `Campaign`/`Scenario` symbols so callers share
 * one source of truth for which campaign / which scenario.
 */
import type { Campaign, Scenario } from '@5argon/arkham-kohaku';
import type {
  CampaignLogDb,
  CampaignLogEn,
  LogEntryDef,
  EnEntry,
  AchievementDef,
  AchievementInference,
  EnAchievement,
  LogValidator,
  ValidatorConflict,
  ResolutionEffect,
  ResolutionNotes,
  SpecialInteractionDef,
  EnSpecialInteraction,
  StandaloneSetup,
  StoryCardDef,
} from './types.js';
import { DB, EN } from './generated.js';

/**
 * kohaku `Campaign` codes that differ from the ArkhamCards reference code used
 * for the data filenames. Lets callers pass a kohaku `Campaign` value directly.
 */
const CODE_ALIASES: Record<string, string> = {
  eote: 'eoe', // Edge of the Earth
  tsk: 'tskc', // The Scarlet Keys
};
const resolveCode = (code: string): string => CODE_ALIASES[code] ?? code;

export interface CampaignLog {
  db: CampaignLogDb;
  en: CampaignLogEn;
}

/** Returns the db+en pair for a campaign (kohaku `Campaign` or code), or undefined. */
/** A Return-to campaign's `originalId` (ArkhamCards' id) where it differs from our campaign code. */
const ORIGINAL_CODES: Record<string, string> = { core: 'notz' };

/** The story cards a campaign can put in a deck: its own, and for a Return-to campaign its
 *  original's too. */
export function campaignStoryCards(campaign: Campaign | string): StoryCardDef[] {
  const log = getCampaignLog(campaign);
  if (!log) return [];
  const originalId = log.db.originalId;
  const original = originalId ? getCampaignLog(ORIGINAL_CODES[originalId] ?? originalId) : undefined;
  return [...(original?.db.storyCards ?? []), ...(log.db.storyCards ?? [])];
}

/** The story cards that can leave a deck during a campaign (`canLeave`), by card code: its own and its
 *  original's, and the side stories' that it can take. */
export function leavableStoryCards(campaign: Campaign | string): Set<string> {
  const log = getCampaignLog(campaign);
  if (!log) return new Set();
  const side = (DB['side']?.storyCards ?? []).filter((s) => Array.isArray(s.canLeave) && s.canLeave.includes(log.db.code));
  return new Set([...campaignStoryCards(campaign).filter((s) => s.canLeave === true), ...side].flatMap((s) => s.codes));
}

/** Every campaign's story cards, side stories included, by card code. */
export function allStoryCardCodes(): Set<string> {
  const codes = new Set<string>();
  for (const code of Object.keys(DB)) for (const s of DB[code]!.storyCards ?? []) for (const c of s.codes) codes.add(c);
  return codes;
}

export function getCampaignLog(campaign: Campaign | string): CampaignLog | undefined {
  const code = resolveCode(campaign);
  const db = DB[code];
  const en = EN[code];
  if (!db || !en) return undefined;
  return { db, en };
}

/** Campaign codes that have generated log data. */
export function availableCampaignLogCodes(): string[] {
  return Object.keys(DB).filter((code) => code in EN);
}

/**
 * Playable scenarios (ArkhamCards type `'story'`) in campaign order. Use this for
 * per-scenario features that don't apply to interludes/epilogues — e.g. the XP
 * highscore. Falls back to the distinct entry scenarios when `scenarioMeta` is absent.
 */
export function playableScenarios(log: CampaignLog): string[] {
  const meta = log.db.scenarioMeta;
  if (meta && meta.length) return meta.filter((s) => s.type === 'story').map((s) => s.id);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const e of log.db.entries) {
    const s = e.scenario;
    if (!s || s.startsWith('$') || s === 'campaign' || s === 'hidden' || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
  }
  return out;
}

/** The campaign-data code whose `scenarioMeta` is the canonical standalone catalogue. */
const STANDALONE_CATALOG_CODE = 'side';

export interface StandaloneScenario {
  /** campaign-data code that owns the catalogue entry (`'side'`). */
  code: string;
  /** Scenario id (e.g. `'carnevale_of_horrors'`). */
  scenario: string;
  /** Display name (ArkhamCards `scenario_name`); a de-slugged id is the fallback. */
  name: string;
  /** First-choice resolutions in book order (empty when the scenario records none). */
  resolutions: string[];
  /** How the app presents the reward — Victory display (VP, `true`) vs flat Experience (XP,
   *  `false`); see {@link ScenarioMeta.victoryDisplay}. Defaults to `true` when unknown. */
  victoryDisplay: boolean;
}

function deslugScenario(id: string): string {
  return id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * The catalogue of OFFICIAL standalone scenarios a player can record as having
 * been played *inside* a campaign — the FFG "Side Scenarios" collection (Carnevale
 * of Horrors, Guardians of the Abyss' two scenarios, The Labyrinths of Lunacy, …)
 * in book order. Fan-made community side-stories (ArkhamCards `custom`, flagged
 * `fanMade`) are excluded. Each carries its possible first-choice resolutions, so
 * the editor can offer the same resolution picker a regular scenario gets.
 */
export function standaloneScenarios(): StandaloneScenario[] {
  const log = getCampaignLog(STANDALONE_CATALOG_CODE);
  if (!log) return [];
  return (log.db.scenarioMeta ?? [])
    .filter((m) => m.type === 'story' && !m.fanMade)
    .map((m) => ({
      code: STANDALONE_CATALOG_CODE,
      scenario: m.id,
      name: log.en.scenarioNames?.[m.id] ?? deslugScenario(m.id),
      resolutions: m.resolutions ?? [],
      victoryDisplay: m.victoryDisplay ?? true,
    }));
}

/**
 * The standalone-mode setup (allowed difficulties + chaos bag) for a scenario, or
 * undefined when none is curated/extracted. `code` is `'side'` for Scenario-Pack
 * scenarios, or the host campaign code for a campaign scenario played standalone.
 * Drives a Standalone Archive's difficulty radio + chaos-bag seed.
 */
export function standaloneSetup(
  code: Campaign | string,
  scenario: string,
): StandaloneSetup | undefined {
  const log = getCampaignLog(code);
  return log?.db.scenarioMeta?.find((m) => m.id === scenario)?.standaloneSetup;
}

export interface ResolvedLogEntry {
  /** Composite key `"<section>.<id>"`. */
  key: string;
  def: LogEntryDef;
  en: EnEntry;
}

/**
 * The recordable entries for a section, resolved with their English text —
 * the rows a player searches in the campaign-log dropdown. Hidden/bookkeeping
 * entries are excluded.
 */
export function sectionEntries(log: CampaignLog, sectionId: string): ResolvedLogEntry[] {
  const out: ResolvedLogEntry[] = [];
  for (const def of log.db.entries) {
    if (def.section !== sectionId || def.hidden) continue;
    const key = `${def.section}.${def.id}`;
    const en = log.en.entries[key];
    if (!en) continue;
    out.push({ key, def, en });
  }
  return out;
}

/**
 * Returns the validators violated by the recorded set, resolved for display:
 *  - `mutuallyExclusive`: two or more of its entries recorded together.
 *  - `disjointSections`: a card recorded in MORE THAN ONE of its `cards` sections (the
 *    recorded card sets overlap) — reports the offending card codes.
 */
export function findValidatorConflicts(
  log: CampaignLog,
  recordedKeys: ReadonlySet<string>
): ValidatorConflict[] {
  const out: ValidatorConflict[] = [];
  for (const v of log.db.validators ?? []) {
    if (v.type === 'disjointSections') {
      // The card codes recorded under EVERY listed section — i.e. cards living in two
      // places at once (a cultist can't be both interrogated and got away).
      const codeSets = v.sections.map((sec) => {
        const prefix = sec + '.';
        const codes = new Set<string>();
        for (const k of recordedKeys) if (k.startsWith(prefix)) codes.add(k.slice(prefix.length));
        return codes;
      });
      const [first, ...rest] = codeSets;
      const cards = first ? [...first].filter((c) => rest.every((s) => s.has(c))) : [];
      if (cards.length)
        out.push({ type: 'disjointSections', scenario: v.scenario, sections: v.sections, cards });
    } else if (v.entries.filter((e) => recordedKeys.has(e)).length >= 2) {
      out.push({ type: 'mutuallyExclusive', scenario: v.scenario, entries: v.entries });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Achievements

export interface ResolvedAchievement {
  def: AchievementDef;
  en: EnAchievement;
}

/** A campaign's achievements (including any inherited shared ones), resolved with text. */
export function achievementsFor(log: CampaignLog): ResolvedAchievement[] {
  return log.db.achievements
    .map((def) => ({ def, en: log.en.achievements[def.id] }))
    .filter((a): a is ResolvedAchievement => Boolean(a.en));
}

/**
 * Achievements tied to one specific scenario — e.g. to surface "achievements you
 * can earn here" alongside a scenario's setup reference. Campaign-wide
 * achievements (no `scenario`) are excluded.
 */
export function achievementsForScenario(
  log: CampaignLog,
  scenario: Scenario | string
): ResolvedAchievement[] {
  return achievementsFor(log).filter((a) => a.def.scenario === scenario);
}

// ---------------------------------------------------------------------------
// Special interactions (roster-gated flavor moments)

export interface ResolvedSpecialInteraction {
  def: SpecialInteractionDef;
  en: EnSpecialInteraction;
}

/** A campaign's special interactions, resolved with their English title + blurb. */
export function specialInteractionsFor(log: CampaignLog): ResolvedSpecialInteraction[] {
  return (log.db.specialInteractions ?? [])
    .map((def) => ({ def, en: log.en.specialInteractions?.[def.id] }))
    .filter((s): s is ResolvedSpecialInteraction => Boolean(s.en));
}

/** A played investigator resolved to the fields a {@link SpecialInteractionMatch} needs. */
export interface RosterInvestigator {
  /** Investigator card code (e.g. `'03006'`). */
  code: string;
  /** The investigator's class(es), lowercased (e.g. `['rogue']`, `['guardian','mystic']`). */
  factions: readonly string[];
  /** The investigator's traits (e.g. `['Drifter','Wayfarer']`); compared case-insensitively. */
  traits: readonly string[];
}

/**
 * Whether a special interaction's `match` fires for the given roster, and which
 * investigators satisfied it. Centralizes the match semantics in the package; the
 * caller adds the "scenario was reached" gate to decide whether it actually
 * triggered. `investigators` holds every qualifying code (so a `scope:'each'`
 * caller can tally per-investigator); `matched` is true when at least one did.
 */
export function evaluateSpecialInteractionMatch(
  def: SpecialInteractionDef,
  roster: readonly RosterInvestigator[]
): { matched: boolean; investigators: string[] } {
  const m = def.match;
  const ci = (xs: readonly string[]) => xs.map((x) => x.toLowerCase());
  const excluded = def.exclude ? new Set(def.exclude) : null;
  const investigators: string[] = [];
  for (const inv of roster) {
    if (excluded && excluded.has(inv.code)) continue;
    let ok = false;
    if (m.kind === 'code') ok = m.codes.includes(inv.code);
    else if (m.kind === 'trait') {
      const want = new Set(ci(m.traits));
      ok = ci(inv.traits).some((t) => want.has(t));
    } else {
      const want = new Set(ci(m.factions));
      ok = ci(inv.factions).some((f) => want.has(f));
    }
    if (ok) investigators.push(inv.code);
  }
  return { matched: investigators.length > 0, investigators };
}

/** The recorded campaign state an inference rule is evaluated against. */
export interface RecordedCampaignState {
  /** Difficulty code, e.g. `'expert'`. */
  difficulty?: string;
  /** Active ultimatum ids. */
  ultimatums?: readonly string[];
  /** Composite `"section.id"` keys that are recorded (checked). */
  recordedLogs?: ReadonlySet<string>;
  /**
   * Composite `"section.id"` keys that are recorded but CROSSED OFF — a subset of
   * `recordedLogs`. Lets inference tell "still held" from "spent / lost" for
   * cross-off-able entries (e.g. an EotE supply carried to the Summit vs left
   * behind). Read by a `log` rule with an explicit `crossed` flag.
   */
  crossedLogs?: ReadonlySet<string>;
  /** Count values, keyed by `"section.id"` entry key or by section id. */
  logCounts?: Readonly<Record<string, number>>;
  /** Recorded items per section: section id -> set of recorded item ids/codes. */
  recordedSectionItems?: Readonly<Record<string, ReadonlySet<string>>>;
  /** Final chaos-bag composition: token code -> count. */
  finalChaosBag?: Readonly<Record<string, number>>;
  /** Partner statuses: section id -> partner id -> set of statuses (e.g. `alive`). */
  partnerStatuses?: Readonly<Record<string, Readonly<Record<string, ReadonlySet<string>>>>>;
  /** Recorded per-scenario "Extra" choice values, keyed by `"scenario.choiceId"`. */
  scenarioChoiceValues?: Readonly<Record<string, string>>;
  /** Card codes in any version of any deck of the play, for `deckHas` rules. The campaign log has
   *  no decks, so only a consumer that keeps them fills this in. */
  deckCards?: ReadonlySet<string>;
  /** Card codes in any investigator's Earned Story Assets/Weaknesses box, for `storyCard` rules. The
   *  printed log has the box; a consumer that keeps it fills this in. */
  storyCards?: ReadonlySet<string>;
  /** How many investigators the play had at a time (its players, or a solo player's hands). */
  partySize?: number;
  /** Whether the campaign was won, for `won` rules; unknown when the ending isn't recorded. A
   *  consumer fills this in from the ending (see {@link isCleared}). */
  won?: boolean;
  /** Scenario id -> the resolution recorded for it, for `resolution` rules. A scenario missing from
   *  it wasn't played (yet); the whole map missing means the consumer doesn't keep resolutions. */
  scenarioResolutions?: Readonly<Record<string, string>>;
  /** The earlier campaigns the play's investigators come from, each counted once, for
   *  `investigatorCampaigns` rules. Only a consumer that keeps the decks fills this in. */
  investigatorCampaigns?: ReadonlySet<string>;
  /** The play's investigators neither killed nor driven insane in it, by their original printing, for
   *  `investigator` rules. Only a consumer that keeps the decks fills this in. */
  investigators?: ReadonlySet<string>;
}

/**
 * Evaluates whether an inference rule is satisfied by the recorded state — i.e.
 * whether the achievement should be auto-marked as earned. Returns `undefined`
 * when the relevant state hasn't been recorded yet (so the UI can show
 * "pending" rather than a hard false).
 */
export function evaluateInference(
  infer: AchievementInference,
  state: RecordedCampaignState
): boolean | undefined {
  switch (infer.type) {
    case 'difficulty': {
      if (state.difficulty === undefined) return undefined;
      const opts = Array.isArray(infer.is) ? infer.is : [infer.is];
      return opts.includes(state.difficulty);
    }
    case 'ultimatums': {
      if (state.ultimatums === undefined) return undefined;
      const n = state.ultimatums.length;
      return (infer.min === undefined || n >= infer.min) && (infer.max === undefined || n <= infer.max);
    }
    case 'log': {
      if (!state.recordedLogs) return undefined;
      const present = state.recordedLogs.has(infer.key);
      if (infer.crossed === undefined) return present;
      const crossed = state.crossedLogs?.has(infer.key) ?? false;
      return present && (infer.crossed ? crossed : !crossed);
    }
    case 'logAbsent':
      if (!state.recordedLogs) return undefined;
      return !state.recordedLogs.has(infer.key);
    case 'logCount': {
      const v = state.logCounts?.[infer.key];
      if (v === undefined) return undefined;
      return (infer.min === undefined || v >= infer.min) && (infer.max === undefined || v <= infer.max);
    }
    case 'sectionHas': {
      const set = state.recordedSectionItems?.[infer.section];
      if (!set) return undefined;
      return set.has(infer.item);
    }
    case 'sectionCount': {
      // A recorded log with nothing in the section holds none of it.
      const set = state.recordedSectionItems?.[infer.section] ?? (state.recordedLogs ? new Set<string>() : undefined);
      if (!set) return undefined;
      // A per-investigator item is keyed `<investigator>.<item>`.
      const only = infer.items ? new Set(infer.items) : null;
      const n = only ? [...set].filter((id) => only.has(id.slice(id.lastIndexOf('.') + 1))).length : set.size;
      return (infer.min === undefined || n >= infer.min) && (infer.max === undefined || n <= infer.max);
    }
    case 'chaosToken': {
      // A recorded bag lists every token it holds, so a token it leaves out is 0 of them.
      const bag = state.finalChaosBag;
      if (!bag || !Object.keys(bag).length) return undefined;
      const n = bag[infer.token] ?? 0;
      return (infer.min === undefined || n >= infer.min) && (infer.max === undefined || n <= infer.max);
    }
    case 'scenarioChoice': {
      const raw = state.scenarioChoiceValues?.[`${infer.scenario}.${infer.choice}`];
      if (raw === undefined || raw === '') return undefined;
      if (infer.is !== undefined) {
        const opts = Array.isArray(infer.is) ? infer.is : [infer.is];
        return opts.includes(raw);
      }
      const v = Number(raw);
      if (!Number.isFinite(v)) return undefined;
      return (infer.min === undefined || v >= infer.min) && (infer.max === undefined || v <= infer.max);
    }
    case 'partnerStatus': {
      const section = state.partnerStatuses?.[infer.section];
      if (!section) return undefined;
      const has = section[infer.partner]?.has(infer.status) ?? false;
      return infer.absent ? !has : has;
    }
    case 'deckHas':
      return state.deckCards ? infer.cards.some((c) => state.deckCards!.has(c)) : undefined;
    case 'storyCard':
      return state.storyCards ? infer.cards.some((c) => state.storyCards!.has(c)) : undefined;
    case 'won':
      return state.won;
    case 'resolution': {
      if (!state.scenarioResolutions) return undefined;
      const r =
        state.scenarioResolutions[infer.scenario] ??
        state.scenarioResolutions[`return_to_${infer.scenario}`];
      if (r === undefined) return false;
      return infer.is === undefined || [infer.is].flat().includes(r);
    }
    case 'partySize':
      if (state.partySize === undefined) return undefined;
      return (
        (infer.min === undefined || state.partySize >= infer.min) &&
        (infer.max === undefined || state.partySize <= infer.max)
      );
    case 'investigatorCampaigns':
      return state.investigatorCampaigns ? state.investigatorCampaigns.size >= infer.min : undefined;
    case 'investigator':
      return state.investigators ? infer.cards.some((c) => state.investigators!.has(c)) : undefined;
    case 'allOf': {
      const rs = infer.of.map((s) => evaluateInference(s, state));
      if (rs.some((r) => r === false)) return false;
      if (rs.some((r) => r === undefined)) return undefined;
      return true;
    }
    case 'anyOf': {
      const rs = infer.of.map((s) => evaluateInference(s, state));
      if (rs.some((r) => r === true)) return true;
      if (rs.some((r) => r === undefined)) return undefined;
      return false;
    }
    case 'countOf': {
      const rs = infer.of.map((s) => evaluateInference(s, state));
      const held = rs.filter((r) => r === true).length;
      const open = rs.filter((r) => r === undefined).length;
      const min = infer.min ?? 0;
      const max = infer.max ?? Infinity;
      if (held + open < min || held > max) return false;
      if (held >= min && held + open <= max) return true;
      return undefined;
    }
  }
}

export interface AchievementProgress {
  /** `true`/`false` when fully auto-determined; `undefined` when manual input is still needed. */
  earned: boolean | undefined;
  /** For `list` achievements: per-item state (`undefined` = manual / not yet recorded). */
  items?: Record<string, boolean | undefined>;
}

/**
 * Evaluates an achievement against recorded state. For `list` achievements with
 * per-item links (`itemInfer`), returns each item's auto-state and an overall
 * `earned` that is `true` only when every item is satisfied (and `undefined`
 * while any item is manual/pending). Binary/count achievements use `infer`.
 */
export function evaluateAchievement(
  def: AchievementDef,
  state: RecordedCampaignState
): AchievementProgress {
  // A `list` with a top-level `infer` (no per-item links) is earned as a whole
  // from an aggregate rule (e.g. obligations: task_progress >= 5); its items are
  // shown for reference but not individually auto-checked. Otherwise a list with
  // items uses per-item evaluation.
  if (def.itemInfer || (def.type === 'list' && def.items && !def.infer)) {
    const items: Record<string, boolean | undefined> = {};
    for (const id of def.items ?? []) {
      const rule = def.itemInfer?.[id];
      const ticked = rule ? evaluateInference(rule, state) : undefined; // no link => manual
      items[id] = def.itemsByHand && !ticked ? undefined : ticked;
    }
    const states = Object.values(items);
    const earned = states.length && states.every((s) => s === true)
      ? true
      : states.some((s) => s === undefined)
        ? undefined
        : false;
    return { earned, items };
  }
  if (def.infer) return { earned: evaluateInference(def.infer, state) };
  return { earned: undefined }; // manual
}

/**
 * Does an inference rule (recursively) depend on recorded data that ISN'T in the campaign log —
 * a per-scenario `scenarioChoice` Extra, the active `ultimatums`, the `difficulty` played, or an
 * `investigator` of the decks (none of which the log's notes record; arkham.life knows them from the
 * rest of the campaign record). Such rules are undecidable from the log alone → "extra" scope.
 */
function inferUsesExtras(rule: AchievementInference | undefined): boolean {
  if (!rule) return false;
  if (['scenarioChoice', 'ultimatums', 'difficulty', 'investigator'].includes(rule.type)) return true;
  if (rule.type === 'allOf' || rule.type === 'anyOf' || rule.type === 'countOf') return rule.of.some(inferUsesExtras);
  return false;
}

/**
 * How an achievement can be auto-derived:
 *  - `'log'`    — from the campaign log alone, so any consumer can infer it;
 *  - `'extra'`  — only by a consumer that holds the per-scenario "Extra" inputs (its
 *                 `infer`/`itemInfer` references a `scenarioChoice`, or it carries `lifeInfer`);
 *                 log-only consumers treat it as manual;
 *  - `'manual'` — no inference at all; always a manual tick.
 */
export function achievementInferScope(def: AchievementDef): 'log' | 'extra' | 'manual' {
  const hasInfer = Boolean(def.infer || def.itemInfer);
  if (!hasInfer && !def.lifeInfer) return 'manual';
  if (def.lifeInfer === 'log') return 'log';
  if (def.lifeInfer || inferUsesExtras(def.infer) || Object.values(def.itemInfer ?? {}).some(inferUsesExtras)) return 'extra';
  return 'log';
}

/**
 * Which part of the log an inference reads: its notes and sections, the investigators' Earned Story
 * Assets/Weaknesses boxes, both, or neither (only decks, the difficulty, the party or Extra answers).
 * A consumer tells the player where an automatic check looks.
 */
export type InferenceLogSource = 'notes' | 'storyBox' | 'both' | 'none';

/** Rules that read something kept outside the log. */
const OUTSIDE_LOG: ReadonlySet<AchievementInference['type']> = new Set<AchievementInference['type']>([
  'deckHas',
  'difficulty',
  'partySize',
  'investigatorCampaigns',
  'investigator',
  'ultimatums',
  'scenarioChoice'
]);

function logParts(rule: AchievementInference | undefined, into: { notes: boolean; storyBox: boolean }): void {
  if (!rule) return;
  if (rule.type === 'allOf' || rule.type === 'anyOf' || rule.type === 'countOf') {
    for (const r of rule.of) logParts(r, into);
  } else if (rule.type === 'storyCard') into.storyBox = true;
  else if (!OUTSIDE_LOG.has(rule.type)) into.notes = true;
}

/** {@link InferenceLogSource} of rules read together. */
export function inferenceLogSource(...rules: (AchievementInference | undefined)[]): InferenceLogSource {
  const parts = { notes: false, storyBox: false };
  for (const r of rules) logParts(r, parts);
  return parts.notes ? (parts.storyBox ? 'both' : 'notes') : parts.storyBox ? 'storyBox' : 'none';
}

/** Where an achievement's automatic check reads the log: its `infer` and `itemInfer` rules, or for a
 *  manual one, the `impliedBy` rule that proves some plays. A `lifeInfer` one has no rule here. */
export function achievementLogSource(def: AchievementDef): InferenceLogSource {
  if (def.infer || def.itemInfer) return inferenceLogSource(def.infer, ...Object.values(def.itemInfer ?? {}));
  return inferenceLogSource(def.impliedBy);
}

const numRange = (min?: number, max?: number): string =>
  min !== undefined && max !== undefined ? (min === max ? `${min}` : `${min}–${max}`) : min !== undefined ? `${min}+` : max === 0 ? '0' : max !== undefined ? `≤${max}` : 'any';

/** One human-readable line for an inference rule, resolving log keys / scenarios to their display text. */
function describeRule(
  rule: AchievementInference,
  log: CampaignLog,
  extraMark: boolean,
  cardName: (code: string) => string
): string {
  const noteText = (key: string) => log.en.entries?.[key]?.text ?? key.replace(/^campaign_notes\./, '');
  const sectionName = (section: string) => log.en.sections?.[section] ?? section.replace(/_/g, ' ');
  // A section's item is named in `items` (a card, a partner), or by its entry (a checklist's line).
  const itemName = (section: string, id: string) =>
    log.en.items?.[id] ?? log.en.entries?.[`${section}.${id}`]?.text ?? id.replace(/_/g, ' ');
  switch (rule.type) {
    case 'difficulty':
      return `Played on ${[rule.is].flat().join(' / ')}`;
    case 'ultimatums':
      return `${numRange(rule.min, rule.max)} ultimatums active`;
    case 'log':
      return `"${noteText(rule.key)}"${rule.crossed === true ? ' (crossed off)' : rule.crossed === false ? ' (still held)' : ''}`;
    case 'logAbsent':
      return `"${noteText(rule.key)}" not recorded`;
    case 'logCount': {
      // A count is a counter section ("Yig's Fury") or an entry worded around its number (#X#).
      const range = numRange(rule.min, rule.max);
      const text = log.en.entries?.[rule.key]?.text;
      if (text?.includes('#X#')) return text.replace('#X#', range);
      return `${log.en.sections?.[rule.key] ?? text ?? rule.key.replace(/_/g, ' ')}: ${range}`;
    }
    case 'sectionHas':
      return `"${itemName(rule.section, rule.item)}" recorded in ${sectionName(rule.section)}`;
    case 'sectionCount':
      return `${numRange(rule.min, rule.max)} recorded in ${sectionName(rule.section)}${rule.items ? ` (${rule.items.map((id) => itemName(rule.section, id)).join(', ')})` : ''}`;
    case 'won':
      return 'The campaign was won';
    case 'resolution': {
      const scen = log.en.scenarioNames?.[rule.scenario] ?? rule.scenario.replace(/_/g, ' ');
      if (rule.is === undefined) return `${scen} was played`;
      const name = (id: string) =>
        id === 'no_resolution' ? 'no resolution' : /^R\d+$/.test(id) ? `Resolution ${id.slice(1)}` : id.replace(/_/g, ' ');
      return `${scen} ended with ${[rule.is].flat().map(name).join(' / ')}`;
    }
    case 'chaosToken':
      return `${numRange(rule.min, rule.max)} ${rule.token.replace(/_/g, ' ')} in the final chaos bag`;
    case 'scenarioChoice': {
      const sc = log.en.scenarioChoices?.[`${rule.scenario}.${rule.choice}`];
      const scen = log.en.scenarioNames?.[rule.scenario] ?? rule.scenario;
      const label = sc?.label ?? rule.choice;
      const val = rule.is !== undefined ? [rule.is].flat().map((v) => sc?.options?.[v] ?? v).join(' / ') : numRange(rule.min, rule.max);
      return `${extraMark ? '(Extra) ' : ''}${scen}, ${label}: ${val}`;
    }
    case 'partnerStatus': {
      const status = rule.status === 'name_crossed' ? 'crossed off' : rule.status.replace(/_/g, ' ');
      return `${itemName(rule.section, rule.partner)} ${rule.absent ? 'is not' : 'is'} ${status} in ${sectionName(rule.section)}`;
    }
    case 'deckHas':
      return `A deck holds ${rule.cards.map(cardName).join(' or ')}`;
    case 'storyCard':
      return `Earned Story Assets/Weaknesses holds ${rule.cards.map(cardName).join(' or ')}`;
    case 'partySize':
      return `${numRange(rule.min, rule.max)} investigators`;
    case 'investigatorCampaigns':
      return `Investigators from ${rule.min} different earlier campaigns`;
    case 'investigator':
      return `${[...new Set(rule.cards.map(cardName))].join(' or ')} was one of the investigators, and wasn't killed or driven insane`;
    case 'allOf':
      return `All of: ${rule.of.map((r) => describeRule(r, log, extraMark, cardName)).join(', ')}`;
    case 'anyOf':
      return `Any of the following: ${rule.of.map((r) => describeRule(r, log, extraMark, cardName)).join(', ')}`;
    case 'countOf':
      return `${numRange(rule.min, rule.max)} of the following: ${rule.of.map((r) => describeRule(r, log, extraMark, cardName)).join(', ')}`;
  }
}

/**
 * Human-readable lines describing what an achievement auto-checks (for a "why is this a gear?" modal).
 * `allOf` is flattened into one line per condition. Empty for a purely manual achievement, or for a
 * `lifeInfer` one with no expressible rule (the consumer can fall back to the achievement's own text).
 * `extraMark` starts a scenario result's line with "(Extra) ", naming arkham.life's Extra tab.
 */
/** `cardName` names a card code (the rules list cards by code); without it the codes are shown. */
export function describeAchievementInference(
  def: AchievementDef,
  log: CampaignLog,
  { extraMark = true, cardName = (code: string) => code }: { extraMark?: boolean; cardName?: (code: string) => string } = {}
): string[] {
  if (def.infer) return def.infer.type === 'allOf' ? def.infer.of.map((r) => describeRule(r, log, extraMark, cardName)) : [describeRule(def.infer, log, extraMark, cardName)];
  if (def.itemInfer) return Object.values(def.itemInfer).map((r) => describeRule(r, log, extraMark, cardName));
  return [];
}

/** One line of an achievement's rule drawn as a tree: a group of conditions, or one condition. */
export interface InferenceNode {
  /** `all`: every child must hold. `any`: one is enough. `count`: between `min` and `max` of them.
   *  `leaf`: one condition, worded in `text`. */
  kind: 'all' | 'any' | 'count' | 'leaf';
  text?: string;
  min?: number;
  max?: number;
  /** This play's result, when a play was given: met, not met, or not recorded. */
  result?: 'met' | 'unmet' | 'unknown';
  /** What the play recorded for this condition, when that says more than the result: the
   *  resolution reached, the Extra answer given, the number counted. */
  recorded?: string;
  children?: InferenceNode[];
}

export interface TraceOptions {
  /** The play to check; without it the tree has no results. */
  state?: RecordedCampaignState;
  extraMark?: boolean;
  cardName?: (code: string) => string;
}

const resolutionName = (id: string): string =>
  id === 'no_resolution' ? 'no resolution' : /^R\d+$/.test(id) ? `Resolution ${id.slice(1)}` : id.replace(/_/g, ' ');

/** What a play recorded for one condition, worded for the reader. */
function recordedFor(rule: AchievementInference, state: RecordedCampaignState, log: CampaignLog): string | undefined {
  switch (rule.type) {
    case 'resolution': {
      const r = state.scenarioResolutions?.[rule.scenario] ?? state.scenarioResolutions?.[`return_to_${rule.scenario}`];
      return r ? resolutionName(r) : undefined;
    }
    case 'scenarioChoice': {
      const key = `${rule.scenario}.${rule.choice}`;
      const v = state.scenarioChoiceValues?.[key];
      return v ? (log.en.scenarioChoices?.[key]?.options?.[v] ?? v) : undefined;
    }
    case 'logCount': {
      const n = state.logCounts?.[rule.key];
      return n === undefined ? undefined : String(n);
    }
    default:
      return undefined;
  }
}

/** A rule as a tree: each group with its conditions under it, each condition worded as
 *  `describeAchievementInference` words it, and with `state`, whether this play met it. */
export function traceInference(rule: AchievementInference, log: CampaignLog, options: TraceOptions = {}): InferenceNode {
  const { state, extraMark = true, cardName = (code: string) => code } = options;
  const value = state ? evaluateInference(rule, state) : null;
  const result = value === null ? {} : { result: value === true ? ('met' as const) : value === false ? ('unmet' as const) : ('unknown' as const) };
  if (rule.type === 'allOf' || rule.type === 'anyOf' || rule.type === 'countOf') {
    return {
      kind: rule.type === 'allOf' ? 'all' : rule.type === 'anyOf' ? 'any' : 'count',
      ...(rule.type === 'countOf' ? { ...(rule.min !== undefined ? { min: rule.min } : {}), ...(rule.max !== undefined ? { max: rule.max } : {}) } : {}),
      ...result,
      children: rule.of.map((r) => traceInference(r, log, options))
    };
  }
  const recorded = state ? recordedFor(rule, state, log) : undefined;
  return { kind: 'leaf', text: describeRule(rule, log, extraMark, cardName), ...result, ...(recorded ? { recorded } : {}) };
}

/** Every rule an achievement has, each as a tree. */
export interface AchievementTrace {
  /** What earns it without a tick (`infer`). */
  earnedWhen?: InferenceNode;
  /** For a hand-ticked one, what counts it without a tick anyway (`impliedBy`). */
  impliedWhen?: InferenceNode;
  /** A list achievement's items that have a rule of their own (`itemInfer`), in order. */
  items?: { id: string; label: string; node: InferenceNode }[];
  /** What it needs before it can be earned (`requires`); the editor warns when it fails. */
  needs?: InferenceNode;
}

/** An achievement's rules as trees, with `state`, checked against one play. A `lifeInfer` one has
 *  no rule here: its consumer words its own. */
export function traceAchievement(def: AchievementDef, log: CampaignLog, options: TraceOptions = {}): AchievementTrace {
  const out: AchievementTrace = {};
  if (def.infer) out.earnedWhen = traceInference(def.infer, log, options);
  if (def.impliedBy) out.impliedWhen = traceInference(def.impliedBy, log, options);
  if (def.itemInfer) {
    const labels = log.en.achievements?.[def.id]?.items ?? {};
    out.items = (def.items ?? Object.keys(def.itemInfer))
      .filter((id) => def.itemInfer![id])
      .map((id) => ({ id, label: labels[id] ?? id.replace(/_/g, ' '), node: traceInference(def.itemInfer![id]!, log, options) }));
  }
  if (def.requires) out.needs = traceInference(def.requires, log, options);
  return out;
}

/**
 * For a *manually* checked achievement, tests its `requires` prerequisite against
 * recorded state:
 *   `'ok'`      — no prerequisite, or it is satisfied.
 *   `'warn'`    — the prerequisite is evaluable but unmet (expected log missing):
 *                 the player likely hasn't actually earned this; surface a warning.
 *   `'unknown'` — the prerequisite's data isn't recorded (e.g. a cross-campaign
 *                 rule outside 8-part linked mode): stay silent.
 * Independent of `infer`/`evaluateAchievement` — call it when the player ticks a
 * manual achievement.
 */
export function checkPrerequisite(
  def: AchievementDef,
  state: RecordedCampaignState
): 'ok' | 'warn' | 'unknown' {
  if (!def.requires) return 'ok';
  const r = evaluateInference(def.requires, state);
  return r === false ? 'warn' : r === undefined ? 'unknown' : 'ok';
}

// ---------------------------------------------------------------------------
// Outcome / clear-status

/**
 * The composite entry keys that declare the campaign won vs lost (curated
 * `outcome` tags). Empty arrays for a campaign without outcome tags.
 */
export function outcomeSignals(log: CampaignLog): {
  win: string[];
  loss: string[];
  special: string[];
  /** Subset of `win` tagged as a superior / "better" ending. */
  bestWin: string[];
} {
  const win: string[] = [];
  const loss: string[] = [];
  const special: string[] = [];
  const bestWin: string[] = [];
  for (const def of log.db.entries) {
    const key = `${def.section}.${def.id}`;
    if (def.outcome === 'win') {
      win.push(key);
      if (def.outcomeQuality === 'best') bestWin.push(key);
    } else if (def.outcome === 'loss') loss.push(key);
    else if (def.outcome === 'special') special.push(key);
  }
  return { win, loss, special, bestWin };
}

/** One scenario's resolution-trauma effect, paired with its scenario id. */
export interface ScenarioResolutionEffect {
  /** Scenario id (matches `entry.scenario` / `scenarioMeta.id`). */
  scenario: string;
  /** Resolution id (a first-choice resolution of that scenario). */
  resolution: string;
  effect: ResolutionEffect;
}

/**
 * Every (scenario, resolution) in this campaign whose resolution kills and/or
 * drives the party insane — flattened from `scenarioMeta[].resolutionEffects`.
 * Lets a profile join the player's recorded resolutions (reserved `__resolution`)
 * against the trauma each ending inflicts to tally deaths vs insanities. Empty
 * when the campaign has no resolution effects.
 */
export function resolutionTraumaEffects(log: CampaignLog): ScenarioResolutionEffect[] {
  const out: ScenarioResolutionEffect[] = [];
  for (const sm of log.db.scenarioMeta ?? []) {
    if (!sm.resolutionEffects) continue;
    for (const [resolution, effect] of Object.entries(sm.resolutionEffects)) {
      out.push({ scenario: sm.id, resolution, effect });
    }
  }
  return out;
}

/** What a recorded log tells about one scenario of a play; see {@link resolutionsFromLog}. */
export interface LogResolution {
  /** A note only this scenario writes is recorded, so the play reached it. */
  played: boolean;
  /**
   * The first-choice resolutions the recorded notes allow, in book order: one when the log names
   * the resolution, several when it narrows it down. Empty when the notes fit none (a log that
   * mixes endings), or when the scenario was not played.
   */
  candidates: string[];
}

/**
 * Which resolution of `scenarioId` a play reached, read from its recorded campaign log alone: a
 * resolution is ruled out when a note it always writes is missing, or when a recorded note of this
 * scenario is one it never writes. Only notes a player sees count. Null when the scenario's
 * resolutions write no telling notes ({@link ScenarioMeta.resolutionNotes} absent).
 */
export function resolutionsFromLog(
  log: CampaignLog,
  scenarioId: string,
  recordedLogs: ReadonlySet<string>
): LogResolution | null {
  const sm = log.db.scenarioMeta?.find((m) => m.id === scenarioId);
  if (!sm?.resolutionNotes || !sm.resolutions?.length) return null;
  const visible = visibleEntryKeys(log);
  const notesOf = (r: string): ResolutionNotes => sm.resolutionNotes![r] ?? {};
  const always = (r: string) => (notesOf(r).always ?? []).filter((k) => visible.has(k));
  const writable = (r: string) =>
    new Set([...(notesOf(r).always ?? []), ...(notesOf(r).possible ?? [])]);
  const scenarioNotes = new Set(sm.resolutions.flatMap((r) => [...writable(r)]));
  const present = [...scenarioNotes].filter((k) => visible.has(k) && recordedLogs.has(k));
  if (!present.length) return { played: false, candidates: [] };
  const candidates = sm.resolutions.filter((r) => {
    const w = writable(r);
    return always(r).every((k) => recordedLogs.has(k)) && present.every((k) => w.has(k));
  });
  return { played: true, candidates };
}

/** How much of a scenario's resolutions the log alone can tell; see {@link scenarioLogReach}. */
export interface ScenarioLogReach {
  /**
   * `every`: the log names each resolution. `result`: it tells succeed from failed, not always which
   * resolution. `some`: it names some resolutions or tells some results. `none`: nothing.
   */
  reach: 'every' | 'result' | 'some' | 'none';
  /** Resolutions the log names when a play reaches them, in book order. */
  named: string[];
  /** Resolutions whose result (succeed or failed) the log tells when a play reaches them, named or
   *  not, in book order. */
  results: string[];
  /** The resolutions it doesn't name, grouped with those whose notes can look the same, in book
   *  order (a group of one looks like no other, but writes no note of its own). */
  alike: string[][];
  /** Resolutions that write no note of their own, so a play reaching them may not show at all. */
  silent: string[];
}

/**
 * What {@link resolutionsFromLog} can tell about any play of `scenarioId`: a resolution is named
 * when it always writes a note a player sees and its notes always differ from every other
 * resolution's. Null for a scenario with fewer than two resolutions.
 */
export function scenarioLogReach(log: CampaignLog, scenarioId: string): ScenarioLogReach | null {
  const sm = log.db.scenarioMeta?.find((m) => m.id === scenarioId);
  const all = sm?.resolutions ?? [];
  if (all.length < 2) return null;
  const visible = visibleEntryKeys(log);
  const notesOf = (r: string): ResolutionNotes => sm?.resolutionNotes?.[r] ?? {};
  const always = (r: string) => (notesOf(r).always ?? []).filter((k) => visible.has(k));
  const writable = (r: string) => new Set([...(notesOf(r).always ?? []), ...(notesOf(r).possible ?? [])]);
  const apart = (a: string, b: string) =>
    always(a).some((k) => !writable(b).has(k)) || always(b).some((k) => !writable(a).has(k));
  const silent = all.filter((r) => !always(r).length);
  const seen = all.filter((r) => always(r).length);
  const named = seen.filter((r) => all.every((x) => x === r || apart(r, x)));
  const outcome = (r: string) => sm?.resolutionOutcomes?.[r];
  const resultKnown = (r: string) => {
    const o = outcome(r);
    if (!always(r).length || (o !== 'win' && o !== 'loss')) return false;
    return all.every((x) => x === r || outcome(x) === o || apart(r, x));
  };
  // The resolutions the log doesn't name, joined with those it can't always tell them from.
  const alike: string[][] = [];
  const placed = new Set<string>(named);
  for (const r of all) {
    if (placed.has(r)) continue;
    const group = [r];
    placed.add(r);
    for (let i = 0; i < group.length; i++)
      for (const x of all)
        if (!placed.has(x) && !apart(group[i], x)) {
          group.push(x);
          placed.add(x);
        }
    alike.push(all.filter((x) => group.includes(x)));
  }
  const reach =
    named.length === all.length
      ? 'every'
      : all.every(resultKnown)
        ? 'result'
        : named.length || all.some(resultKnown)
          ? 'some'
          : 'none';
  return { reach, named, results: all.filter(resultKnown), alike, silent };
}

const visibleKeysByLog = new WeakMap<CampaignLog, ReadonlySet<string>>();
/** The `"section.id"` keys of entries a player sees in the log, not hidden ones. */
function visibleEntryKeys(log: CampaignLog): ReadonlySet<string> {
  let keys = visibleKeysByLog.get(log);
  if (!keys) {
    const hiddenSections = new Set((log.db.sections ?? []).filter((s) => s.hidden).map((s) => s.id));
    keys = new Set(
      log.db.entries
        .filter((e) => !e.hidden && !hiddenSections.has(e.section))
        .map((e) => `${e.section}.${e.id}`)
    );
    visibleKeysByLog.set(log, keys);
  }
  return keys;
}

/**
 * Whether a recorded play *cleared* the campaign: it recorded at least one entry
 * tagged `outcome:'win'`. Stylish/pyrrhic wins count (they are tagged `'win'`).
 * Returns `undefined` only when no log state is present at all (so the UI can
 * show "in progress"); `false` means recorded-but-not-won (attempted/lost).
 */
export function isCleared(log: CampaignLog, state: RecordedCampaignState): boolean | undefined {
  if (!state.recordedLogs) return undefined;
  const { win } = outcomeSignals(log);
  return win.some((key) => state.recordedLogs!.has(key));
}

