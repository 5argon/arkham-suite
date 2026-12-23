/** Reads the campaign data by kohaku's `Campaign` and `Scenario`. */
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

/** kohaku's codes that differ from the data files' names. */
const CODE_ALIASES: Record<string, string> = {
  eote: 'eoe', // Edge of the Earth
  tsk: 'tskc', // The Scarlet Keys
};
const resolveCode = (code: string): string => CODE_ALIASES[code] ?? code;

export interface CampaignLog {
  db: CampaignLogDb;
  en: CampaignLogEn;
}

/** ArkhamCards' `originalId` where it isn't our code. */
const ORIGINAL_CODES: Record<string, string> = { core: 'notz' };

/** Its own, and for a Return-to campaign its base's too. */
export function campaignStoryCards(campaign: Campaign | string): StoryCardDef[] {
  const log = getCampaignLog(campaign);
  if (!log) return [];
  const originalId = log.db.originalId;
  const original = originalId ? getCampaignLog(ORIGINAL_CODES[originalId] ?? originalId) : undefined;
  return [...(original?.db.storyCards ?? []), ...(log.db.storyCards ?? [])];
}

/** By card code: its own, its base's, and the side stories' that it can take. */
export function leavableStoryCards(campaign: Campaign | string): Set<string> {
  const log = getCampaignLog(campaign);
  if (!log) return new Set();
  const side = (DB['side']?.storyCards ?? []).filter((s) => Array.isArray(s.canLeave) && s.canLeave.includes(log.db.code));
  return new Set([...campaignStoryCards(campaign).filter((s) => s.canLeave === true), ...side].flatMap((s) => s.codes));
}

/** Side stories included. */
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

export function availableCampaignLogCodes(): string[] {
  return Object.keys(DB).filter((code) => code in EN);
}

/**
 * The `'story'` scenarios in campaign order, or those with entries when there is no `scenarioMeta`.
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

const STANDALONE_CATALOG_CODE = 'side';

export interface StandaloneScenario {
  code: string;
  scenario: string;
  name: string;
  /** In book order. */
  resolutions: string[];
  /** See {@link ScenarioMeta.victoryDisplay}. `true` when unknown. */
  victoryDisplay: boolean;
  /** Can be played as a side-story inside a campaign. See {@link ScenarioMeta.noSideStory}. */
  sideStory: boolean;
}

function deslugScenario(id: string): string {
  return id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** FFG's standalone scenarios in book order, without the fan-made ones. */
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
      sideStory: !m.noSideStory,
    }));
}

/** `code` is `'side'`, or the campaign the scenario is from. */
export function standaloneSetup(
  code: Campaign | string,
  scenario: string,
): StandaloneSetup | undefined {
  const log = getCampaignLog(code);
  return log?.db.scenarioMeta?.find((m) => m.id === scenario)?.standaloneSetup;
}

export interface ResolvedLogEntry {
  /** `"<section>.<id>"`. */
  key: string;
  def: LogEntryDef;
  en: EnEntry;
}

/** Without the hidden ones. */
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

export function findValidatorConflicts(
  log: CampaignLog,
  recordedKeys: ReadonlySet<string>
): ValidatorConflict[] {
  const out: ValidatorConflict[] = [];
  for (const v of log.db.validators ?? []) {
    if (v.type === 'disjointSections') {
      // The cards recorded in every listed section.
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

/** With those shared from its Return-to box. */
export function achievementsFor(log: CampaignLog): ResolvedAchievement[] {
  return log.db.achievements
    .map((def) => ({ def, en: log.en.achievements[def.id] }))
    .filter((a): a is ResolvedAchievement => Boolean(a.en));
}

/** Without those earned over the whole campaign. */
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

export function specialInteractionsFor(log: CampaignLog): ResolvedSpecialInteraction[] {
  return (log.db.specialInteractions ?? [])
    .map((def) => ({ def, en: log.en.specialInteractions?.[def.id] }))
    .filter((s): s is ResolvedSpecialInteraction => Boolean(s.en));
}

export interface RosterInvestigator {
  code: string;
  /** In lower case. */
  factions: readonly string[];
  traits: readonly string[];
}

/** Who of the roster fits. Whether the scenario was reached is for the caller to check. */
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

/** What a rule is checked against. A field left out is not recorded. */
export interface RecordedCampaignState {
  difficulty?: string;
  ultimatums?: readonly string[];
  /** `"section.id"` keys. */
  recordedLogs?: ReadonlySet<string>;
  /** Those of `recordedLogs` that are crossed off. */
  crossedLogs?: ReadonlySet<string>;
  /** By `"section.id"` or section id. */
  logCounts?: Readonly<Record<string, number>>;
  /** By section id. */
  recordedSectionItems?: Readonly<Record<string, ReadonlySet<string>>>;
  /** Token code -> count. */
  finalChaosBag?: Readonly<Record<string, number>>;
  /** Section id -> partner id -> statuses. */
  partnerStatuses?: Readonly<Record<string, Readonly<Record<string, ReadonlySet<string>>>>>;
  /** By `"scenario.choiceId"`. */
  scenarioChoiceValues?: Readonly<Record<string, string>>;
  /**
   * In any version of any deck. The log has no decks, so only a consumer that keeps them can tell.
   */
  deckCards?: ReadonlySet<string>;
  /** In any Earned Story Assets/Weaknesses box. */
  storyCards?: ReadonlySet<string>;
  /** At a time: the players, or a solo player's hands. */
  partySize?: number;
  /** From the ending, see {@link isCleared}. */
  won?: boolean;
  /** Scenario id -> resolution. A scenario missing from it wasn't played. */
  scenarioResolutions?: Readonly<Record<string, string>>;
  /** The earlier campaigns the investigators come from. Needs the decks. */
  investigatorCampaigns?: ReadonlySet<string>;
  /** Neither killed nor driven insane, by original printing. Needs the decks. */
  investigators?: ReadonlySet<string>;
}

/** `undefined` when what it reads isn't recorded. */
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
  /** `undefined` when it needs a tick. */
  earned: boolean | undefined;
  /** For `list`, by item. `undefined` when it needs a tick. */
  items?: Record<string, boolean | undefined>;
}

/** A `list` with `itemInfer` is earned when every item is. */
export function evaluateAchievement(
  def: AchievementDef,
  state: RecordedCampaignState
): AchievementProgress {
  // A `list` with only an `infer` is earned as a whole (obligations: task_progress >= 5).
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
 * Whether a rule reads something the log's notes don't have: an Extra answer, the Ultimatums, the
 * difficulty or an investigator.
 */
function inferUsesExtras(rule: AchievementInference | undefined): boolean {
  if (!rule) return false;
  if (['scenarioChoice', 'ultimatums', 'difficulty', 'investigator'].includes(rule.type)) return true;
  if (rule.type === 'allOf' || rule.type === 'anyOf' || rule.type === 'countOf') return rule.of.some(inferUsesExtras);
  return false;
}

/** `'log'`: from the log alone. `'extra'`: needs the Extra answers too. `'manual'`: by a tick. */
export function achievementInferScope(def: AchievementDef): 'log' | 'extra' | 'manual' {
  const hasInfer = Boolean(def.infer || def.itemInfer);
  if (!hasInfer && !def.lifeInfer) return 'manual';
  if (def.lifeInfer === 'log') return 'log';
  if (def.lifeInfer || inferUsesExtras(def.infer) || Object.values(def.itemInfer ?? {}).some(inferUsesExtras)) return 'extra';
  return 'log';
}

/**
 * Which part of the log a rule reads: its notes and sections, the Earned Story boxes, both or
 * neither.
 */
export type InferenceLogSource = 'notes' | 'storyBox' | 'both' | 'none';

/** Rules about something outside the log. */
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

export function inferenceLogSource(...rules: (AchievementInference | undefined)[]): InferenceLogSource {
  const parts = { notes: false, storyBox: false };
  for (const r of rules) logParts(r, parts);
  return parts.notes ? (parts.storyBox ? 'both' : 'notes') : parts.storyBox ? 'storyBox' : 'none';
}

/** By its `infer` and `itemInfer`, or its `impliedBy`. */
export function achievementLogSource(def: AchievementDef): InferenceLogSource {
  if (def.infer || def.itemInfer) return inferenceLogSource(def.infer, ...Object.values(def.itemInfer ?? {}));
  return inferenceLogSource(def.impliedBy);
}

const numRange = (min?: number, max?: number): string =>
  min !== undefined && max !== undefined ? (min === max ? `${min}` : `${min}–${max}`) : min !== undefined ? `${min}+` : max === 0 ? '0' : max !== undefined ? `≤${max}` : 'any';

/** One line, with names for the keys. */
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
 * What earns it, a line per condition. Empty when only a tick does, or with `lifeInfer`.
 * `extraMark` starts a scenario result's line with "(Extra) ". Without `cardName`, cards show as
 * codes.
 */
export function describeAchievementInference(
  def: AchievementDef,
  log: CampaignLog,
  { extraMark = true, cardName = (code: string) => code }: { extraMark?: boolean; cardName?: (code: string) => string } = {}
): string[] {
  if (def.infer) return def.infer.type === 'allOf' ? def.infer.of.map((r) => describeRule(r, log, extraMark, cardName)) : [describeRule(def.infer, log, extraMark, cardName)];
  if (def.itemInfer) return Object.values(def.itemInfer).map((r) => describeRule(r, log, extraMark, cardName));
  return [];
}

/** A group of conditions, or one condition. */
export interface InferenceNode {
  /** `count`: between `min` and `max` of the children. `leaf`: one condition, worded in `text`. */
  kind: 'all' | 'any' | 'count' | 'leaf';
  text?: string;
  min?: number;
  max?: number;
  /** When a play was given. */
  result?: 'met' | 'unmet' | 'unknown';
  /** What the play recorded, when that says more than the result. */
  recorded?: string;
  children?: InferenceNode[];
}

export interface TraceOptions {
  /** The play to check. */
  state?: RecordedCampaignState;
  extraMark?: boolean;
  cardName?: (code: string) => string;
}

const resolutionName = (id: string): string =>
  id === 'no_resolution' ? 'no resolution' : /^R\d+$/.test(id) ? `Resolution ${id.slice(1)}` : id.replace(/_/g, ' ');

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

/** With `state`, each condition has the play's result. */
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

export interface AchievementTrace {
  /** `infer`. */
  earnedWhen?: InferenceNode;
  /** `impliedBy`. */
  impliedWhen?: InferenceNode;
  /** `itemInfer`, in order. */
  items?: { id: string; label: string; node: InferenceNode }[];
  /** `requires`. */
  needs?: InferenceNode;
}

/** Has nothing for `lifeInfer`. */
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

/** Checks `requires` for an achievement ticked by hand. `'unknown'` when the log can't tell. */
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

/** The entry keys by `outcome`. */
export function outcomeSignals(log: CampaignLog): {
  win: string[];
  loss: string[];
  special: string[];
  /** Those of `win` that are the better ending. */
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

export interface ScenarioResolutionEffect {
  scenario: string;
  resolution: string;
  effect: ResolutionEffect;
}

/** Every resolution that kills or drives insane. */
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

export interface LogResolution {
  /** A note only this scenario writes is recorded. */
  played: boolean;
  /** The resolutions the notes allow, in book order. Empty when they fit none. */
  candidates: string[];
}

/**
 * Which resolution a play reached, by its log alone. One is ruled out when a note it always writes
 * is missing, or a note it never writes is there. Null when the scenario has no `resolutionNotes`.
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

export interface ScenarioLogReach {
  /**
   * `every`: the log names each resolution. `result`: it tells won from lost. `some`: it does for
   * some of them.
   */
  reach: 'every' | 'result' | 'some' | 'none';
  /** The resolutions the log names. */
  named: string[];
  /** The resolutions whose result the log tells. */
  results: string[];
  /** The rest, grouped by those whose notes can look the same. */
  alike: string[][];
  /** Those that write no note of their own, so a play of them may not show at all. */
  silent: string[];
}

/**
 * What {@link resolutionsFromLog} can tell about any play. Null with fewer than two resolutions.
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

/** Recorded an entry that wins the campaign. `undefined` without a log. */
export function isCleared(log: CampaignLog, state: RecordedCampaignState): boolean | undefined {
  if (!state.recordedLogs) return undefined;
  const { win } = outcomeSignals(log);
  return win.some((key) => state.recordedLogs!.has(key));
}

