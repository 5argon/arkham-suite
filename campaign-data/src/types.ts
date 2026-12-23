/**
 * The shape of the two files each campaign has in `data/`: `<code>-db.json` (`CampaignLogDb`, the
 * logic) and `<code>-en.json` (`CampaignLogEn`, the English words). A log entry is keyed
 * `"<section>.<id>"`, everything else by its `id`. Ids follow ArkhamCards' campaign files.
 */

export interface CampaignLogDb {
  /** kohaku's `Campaign`, but for the aliases in `campaign-log.ts`. */
  code: string;
  name: string;
  kind: 'campaign' | 'return' | 'standalone';
  /** For a Return-to campaign, its base campaign's ArkhamCards id. */
  originalId?: string;
  /** In campaign order. */
  scenarios: string[];
  /** In campaign order. Ids match `entry.scenario`. */
  scenarioMeta?: ScenarioMeta[];
  /** Difficulty -> token code (kohaku's `chaosTokenCode`) -> count. */
  startingChaosBag?: Record<string, Record<string, number>>;
  sections: LogSectionDef[];
  entries: LogEntryDef[];
  achievements: AchievementDef[];
  /** Moments that depend on who is playing (Lola starting backstage). */
  specialInteractions?: SpecialInteractionDef[];
  validators?: LogValidator[];
  /**
   * The story assets and weaknesses it can put in a deck. A Return-to campaign lists only what it
   * adds (see `campaignStoryCards`). Cards the log keeps in a section of their own and random basic
   * weaknesses are not here.
   */
  storyCards?: StoryCardDef[];
}

export interface StoryCardDef {
  /** Every printing. */
  codes: string[];
  /** The scenarios or interludes that give it. */
  scenarios?: string[];
  /**
   * It can leave the deck later in the campaign, so its line in the box can be crossed off. A side
   * story's names the campaigns that can take it.
   */
  canLeave?: true | string[];
  /** Log keys that go with having it. */
  log?: string[];
}

/**
 * Recorded entries that contradict each other.
 * `mutuallyExclusive`: outcomes of one decision (house burned, house standing).
 * `disjointSections`: `cards` sections that can't share a card (Interrogated, Got Away).
 * One decision point each: kidnapped at one and rescued at another is no conflict.
 */
export type LogValidator =
  | {
      type: 'mutuallyExclusive';
      entries: string[];
      scenario?: string;
    }
  | {
      type: 'disjointSections';
      sections: string[];
      scenario?: string;
    };

/** A broken {@link LogValidator}. */
export type ValidatorConflict =
  | { type: 'mutuallyExclusive'; scenario?: string; entries: string[] }
  | {
      type: 'disjointSections';
      scenario?: string;
      sections: string[];
      /** The cards in both sections. */
      cards: string[];
    };

export type SectionType =
  | 'notes'
  /** One number for the whole section. */
  | 'count'
  | 'cards'
  | 'investigatorCount'
  | 'investigatorChecklist'
  | 'checklist'
  /** Partners with a status (EotE, TDC). */
  | 'partner'
  /** A level per resident (FHV). */
  | 'relationship'
  /** TFA. */
  | 'supplies'
  /** Keys with their bearers (TSK). */
  | 'scarletKeys'
  /** TDC. */
  | 'glyphs'
  /** EotE's five seals. */
  | 'seals'
  | 'calendar'
  /** A divider, with no data. */
  | 'header';

export interface ScenarioMeta {
  id: string;
  /** `'story'` is playable. Others are `'interlude'`, `'epilogue'`, ... */
  type: string;
  /**
   * The resolutions a play can be sent to directly, in book order: `no_resolution` (or its
   * `_resigned`, `_defeated`, `_act_N` kinds) and the `R#`. Not those reached only from inside
   * another.
   */
  resolutions?: string[];
  /** The most XP the victory display can give. `0` when it gives none here. */
  maxXp?: number;
  /**
   * What ArkhamCards asks for at the end: `true` the victory points, `false` the total experience,
   * in a scenario that adds XP of its own.
   */
  victoryDisplay?: boolean;
  /** With `victoryDisplay: false`, ArkhamCards' sentence on what the experience adds up. */
  xpNote?: string;
  /** What the log never records, asked in the Extra tab (Dim Carcosa's Hastur version). */
  choices?: ScenarioChoice[];
  /** Not an FFG product, so not in the standalone catalogue. */
  fanMade?: boolean;
  /**
   * A standalone that can't be played as a side-story inside a campaign, only in Standalone Mode
   * (The Labyrinths of Lunacy).
   */
  noSideStory?: boolean;
  /** Who a resolution kills or drives insane, by resolution id. */
  resolutionEffects?: Record<string, ResolutionEffect>;
  /**
   * The log notes each resolution writes, to tell from a log which one was reached ({@link
   * resolutionsFromLog}). Only notes no other scenario of the campaign writes.
   */
  resolutionNotes?: Record<string, ResolutionNotes>;
  /**
   * Our judgement of each resolution, by id. A scenario can succeed without the campaign being won
   * (City of the Elder Things R1). Without an entry it counts as neither.
   */
  resolutionOutcomes?: Record<string, 'win' | 'loss' | 'neutral'>;
  /** Absent when the scenario can't be set up in Standalone Mode. */
  standaloneSetup?: StandaloneSetup;
  /** Can't be won in Standalone Mode, so its plays are neither won nor lost. */
  standaloneUnwinnable?: boolean;
}

export interface StandaloneSetup {
  /** From easy to expert. One bag with no choice of difficulty is `['standard']`. */
  difficulties: string[];
  /** Difficulty -> token code -> count. */
  chaosBag: Record<string, Record<string, number>>;
  /**
   * What the instructions have the players choose first, in order. Labels in {@link
   * CampaignLogEn.standaloneChoices}.
   */
  choices?: StandaloneChoice[];
  /**
   * What the instructions count a play by, beside its resolution and XP. Labels in {@link
   * CampaignLogEn.standaloneScores} and {@link CampaignLogEn.standaloneGoals}.
   */
  scores?: StandaloneScore[];
}

export interface StandaloneScore {
  id: string;
  min?: number;
  max?: number;
}

/** Has `options` or a `number`. */
export interface StandaloneChoice {
  id: string;
  /** Drawn or flipped. What came up is still recorded. */
  random?: boolean;
  number?: { min: number; max?: number };
  options?: StandaloneChoiceOption[];
}

export interface StandaloneChoiceOption {
  id: string;
  /** Tokens it adds to the bag. */
  add?: Record<string, number>;
  /** The bag it is played with in place of the setup's, by difficulty. */
  chaosBag?: Record<string, Record<string, number>>;
}

/** See {@link ScenarioMeta.resolutionNotes}. */
export interface ResolutionNotes {
  /** On every path of the resolution. */
  always?: string[];
  /** On some paths only, or before the scenario's resolutions. */
  possible?: string[];
}

export interface ResolutionEffect {
  /** One per ArkhamCards `trauma` target: a resolution can kill some and madden others. */
  trauma: ResolutionTrauma[];
  /** What it does to the campaign. `'mixed'` can be either. Absent when the campaign goes on. */
  result?: 'win' | 'lose' | 'mixed';
}

export interface ResolutionTrauma {
  killed?: boolean;
  insane?: boolean;
  /**
   * Who suffers it, as ArkhamCards says: `'all'`, `'lead_investigator'`, `'not_resigned'`, ... Only
   * `'all'` can be told per investigator from a log.
   */
  target: string;
  /** Behind a choice inside the resolution, so reaching it doesn't prove it happened. */
  conditional?: boolean;
}

export interface ScenarioChoice {
  id: string;
  /** In display order. */
  options: string[];
  /** Default `dropdown`. `counter` has no `options`, only {@link min} and {@link max}. */
  control?: 'dropdown' | 'radio' | 'counter' | 'cards' | 'supplies';
  /** Default 0. */
  min?: number;
  max?: number;
  /**
   * For `cards`: the pool to pick from, by subtype and by trait or code. Several picks are joined
   * with commas.
   */
  cardFilter?: { types?: string[]; subtypes?: string[]; traits?: string[]; codes?: string[] };
  /**
   * For `supplies`: the log section bought from. Recorded as `<investigator>.<item>=<count>`,
   * joined with commas.
   */
  section?: string;
  /** When the editor asks it: before the resolution (absent), after it, or after the XP. */
  after?: 'resolution' | 'victory';
}

export interface LogSectionDef {
  id: string;
  type: SectionType;
  /** ArkhamCards' bookkeeping, never shown. */
  hidden?: boolean;
  /** Stands on its own, not under the `header` above it (EotE's Expedition Team). */
  major?: boolean;
  /** For `cards`: the pool to pick from, by trait or code. Absent: any card. */
  cardFilter?: { traits?: string[]; codes?: string[] };
  /** The roster of a special section. Labels in `-en.items`. */
  items?: SectionItem[];
  // --- special-section state schema (type-specific; drives a bespoke editor) ---
  /** `partner`: alive, resolute, mia, eliminated, ... */
  statuses?: string[];
  /** `scarletKeys`. */
  trackBearer?: boolean;
  /** `supplies`, `investigatorCount`. */
  perInvestigator?: boolean;
  /** `relationship`, `count`, `investigatorCount`. */
  min?: number;
  max?: number;
}

export interface SectionItem {
  id: string;
  code?: string;
  // partner (`partner` section)
  health?: number;
  sanity?: number;
  resoluteHealth?: number;
  resoluteSanity?: number;
  // supply (`supplies` section)
  cost?: number;
  repeatable?: boolean;
  [k: string]: unknown;
}

export type EntryKind =
  | 'note'
  | 'count'
  | 'cards'
  | 'investigatorCount'
  | 'text'
  /** With progress (EotE, TDC). */
  | 'task';

export interface LogEntryDef {
  id: string;
  section: string;
  kind: EntryKind;
  scenario: string;
  /** What to ask for when recording it. */
  param?: EntryParam;
  crossOut?: boolean;
  /** Drawn with a circled bullet in ArkhamCards. */
  decorate?: 'circle';
  /**
   * The campaign ended with this entry. A grim win is still a `'win'`. `'special'` is neither won
   * nor lost (TCU's Silver Twilight Lodge or Coven victory).
   */
  outcome?: 'win' | 'loss' | 'special';
  /** Better than the campaign's plain win (`umordhoth_repelled`). */
  outcomeQuality?: 'best';
  /** Bookkeeping, never offered. */
  hidden?: boolean;
  /** Can be recorded again with another card or number ("Stashed: #name# (#X#)"). */
  repeatable?: boolean;
  /** For a card entry: the pool `#name#` is picked from. Absent: any card. */
  cardFilter?: { types?: string[]; traits?: string[]; codes?: string[] };
}

export interface EntryParam {
  type: 'count' | 'cards' | 'investigatorCount' | 'text';
  min?: number;
  max?: number;
  cards?: {
    /** `fixed`: one of `codes`. `choice`: any card. */
    mode: 'fixed' | 'choice';
    codes?: string[];
  };
}

export interface AchievementDef {
  id: string;
  type: 'binary' | 'count' | 'list';
  /** For `list`. Labels in `-en`. */
  items?: string[];
  /** For `list`: the rule that ticks each item. One without a rule is ticked by hand. */
  itemInfer?: Record<string, AchievementInference>;
  /** Its rules can tick an item but never rule it out, so the rest can be ticked by hand. */
  itemsByHand?: true;
  /**
   * Progress carries from one playthrough to the next. True for every `list`: it is earned once
   * each item was ticked in some play.
   */
  acrossCampaigns?: boolean;
  /**
   * Followed through one campaign, beyond what the log keeps. `tally`: a count. `rule`: something
   * to do, or never do.
   */
  acrossScenarios?: 'tally' | 'rule';
  /** Win with at least three Ultimatums. */
  lineInTheSand?: boolean;
  /** Win on Expert. */
  expertise?: boolean;
  /** For `count`: the goal. */
  max?: number;
  /** The base campaign's code. Earned once per `(family, id)`. */
  family?: string;
  /** A Return-to achievement its base campaign can earn too. It is written in both files. */
  shared?: boolean;
  /** In the base campaign's file: the Return-to campaign it comes from. */
  from?: string;
  /**
   * Needs something only its Return-to box has. Every Return-to achievement is this or `shared`.
   */
  returnToOnly?: boolean;
  /**
   * Player cards it needs, all of them, one code per card. Any printing, level or parallel counts.
   */
  needsCards?: string[];
  /** One of `needsCards` is enough. */
  needsAnyCard?: boolean;
  /** Earns it without a tick. */
  infer?: AchievementInference;
  /**
   * Only arkham.life can work it out: from its Extra answers, or with `'log'` from the campaign
   * record by a rule this format can't express.
   */
  lifeInfer?: boolean | 'log';
  /** For one ticked by hand: what the log should show. The editor warns when it doesn't. */
  requires?: AchievementInference;
  /**
   * For one ticked by hand: a log that proves it, so it counts without a tick. Never beside
   * `infer`.
   */
  impliedBy?: AchievementInference;
  /** The scenario it is earned in. Absent for the whole campaign. */
  scenario?: string;
}

/**
 * When an achievement is earned. Log keys are `"<section>.<id>"`. `logCount` takes a section id
 * too.
 */
export type AchievementInference =
  | { type: 'difficulty'; is: string | string[] }
  | { type: 'ultimatums'; min?: number; max?: number }
  /** `crossed` absent: recorded, crossed off or not. `false`: still held. `true`: crossed off. */
  | { type: 'log'; key: string; crossed?: boolean }
  | { type: 'logAbsent'; key: string }
  /** The number of an entry or of a section. */
  | { type: 'logCount'; key: string; min?: number; max?: number }
  | { type: 'sectionHas'; section: string; item: string }
  /** With `items`, only those count. */
  | { type: 'sectionCount'; section: string; items?: string[]; min?: number; max?: number }
  | { type: 'won' }
  /**
   * Played to any resolution, or to one of `is`. A Return-to scenario's id counts for its base one.
   */
  | { type: 'resolution'; scenario: string; is?: string | string[] }
  /** In the final chaos bag. */
  | { type: 'chaosToken'; token: string; min?: number; max?: number }
  /** An Extra answer: `min` and `max` for a `counter`, `is` for a picked option. */
  | { type: 'scenarioChoice'; scenario: string; choice: string; min?: number; max?: number; is?: string | string[] }
  /** With `absent`, the partner must not have the status. */
  | { type: 'partnerStatus'; section: string; partner: string; status: string; absent?: boolean }
  /** Some version of a deck held one of these. */
  | { type: 'deckHas'; cards: string[] }
  /** One of these is in an Earned Story Assets/Weaknesses box. */
  | { type: 'storyCard'; cards: string[] }
  /** How many investigators there were at a time. */
  | { type: 'partySize'; min?: number; max?: number }
  /**
   * The investigators come from at least `min` campaigns released before this one. Starter decks,
   * novellas and promos come from none.
   */
  | { type: 'investigatorCampaigns'; min: number }
  /** One of these was played, and neither killed nor driven insane. By original printing. */
  | { type: 'investigator'; cards: string[] }
  | { type: 'allOf'; of: AchievementInference[] }
  | { type: 'anyOf'; of: AchievementInference[] }
  /** How many of them hold. */
  | { type: 'countOf'; of: AchievementInference[]; min?: number; max?: number };

// ---------------------------------------------------------------------------
// Special interactions (roster-gated flavor moments)

/** A moment some investigators trigger. Its words are in `-en.specialInteractions`. */
export interface SpecialInteractionDef {
  id: string;
  scenario: string;
  match: SpecialInteractionMatch;
  /** `'any'`: once for the party. `'each'`: for every investigator who fits. */
  scope: 'any' | 'each';
  /** Investigators who never fit, because they have a moment of their own. */
  exclude?: string[];
  /** The setup role it gives: `'lead'`, `'pilot'`, `'backstage'`, ... */
  role?: string;
  /** The player can decline it, so fitting only means it could have happened. */
  optional?: boolean;
  /** The log entry that settles whether it happened. */
  infer?: AchievementInference;
}

/** One of the listed values is enough. Traits and classes ignore case. */
export type SpecialInteractionMatch =
  | { kind: 'code'; codes: string[] }
  | { kind: 'trait'; traits: string[] }
  | { kind: 'faction'; factions: string[] };

export interface EnSpecialInteraction {
  /** One line, in our own words. */
  text: string;
  title?: string;
}

// ---------------------------------------------------------------------------

export interface CampaignLogEn {
  code: string;
  name: string;
  sections: Record<string, string>;
  entries: Record<string, EnEntry>;
  achievements: Record<string, EnAchievement>;
  specialInteractions?: Record<string, EnSpecialInteraction>;
  /** By item id. */
  items?: Record<string, string>;
  /** By `"<scenario>.<choiceId>"`. */
  scenarioChoices?: Record<string, EnScenarioChoice>;
  scenarioNames?: Record<string, string>;
  /** By `"<scenario>.<choiceId>"`. */
  standaloneChoices?: Record<string, EnStandaloneChoice>;
  /** By `"<scenario>.<scoreId>"`. */
  standaloneScores?: Record<string, string>;
  /** As printed, by scenario id. */
  standaloneGoals?: Record<string, string>;
  /**
   * As printed, by scenario id. A scenario printed with instructions per version has one for each.
   */
  standaloneInstructions?: Record<string, EnStandaloneInstructions[]>;
}

/** Chaos tokens are written `[skull]`. */
export interface EnStandaloneInstructions {
  /** The option of the setup's `version` choice it is for. */
  version?: string;
  /** Its "If you are playing in Standalone Mode ..." sentence. */
  intro: string;
  items: EnStandaloneInstructionsItem[];
}

export interface EnStandaloneInstructionsItem {
  text: string;
  items?: string[];
}

/** As printed. */
export interface EnStandaloneChoice {
  label: string;
  options?: Record<string, string>;
  /** What the instructions say about the options. */
  notes?: string[];
}

export interface EnScenarioChoice {
  label: string;
  /** Default: the option id. */
  options?: Record<string, string>;
}

export interface EnEntry {
  /** May have markup like `[skull]` and `<i>`. */
  text: string;
}

export interface EnAchievement {
  title: string;
  text: string;
  items?: Record<string, string>;
  /** Stands in for `text` where the item list isn't shown. Our own words. */
  summary?: string;
}
