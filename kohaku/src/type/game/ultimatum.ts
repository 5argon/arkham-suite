/** The rule texts are in `string`: `ultimatumText`. */
export enum Ultimatum {
  Agony = 'ultimatum_of_agony',
  BrokenPromises = 'ultimatum_of_broken_promises',
  BrokenVeil = 'ultimatum_of_the_broken_veil',
  Chaos = 'ultimatum_of_chaos',
  Disaster = 'ultimatum_of_disaster',
  Dread = 'ultimatum_of_dread',
  Exile = 'ultimatum_of_exile',
  Failure = 'ultimatum_of_failure',
  Finality = 'ultimatum_of_finality',
  ForbiddenKnowledge = 'ultimatum_of_forbidden_knowledge',
  Hardship = 'ultimatum_of_hardship',
  Highlander = 'ultimatum_of_the_highlander',
  Induction = 'ultimatum_of_induction',
  Malevolence = 'ultimatum_of_malevolence',
  Orthodoxy = 'ultimatum_of_orthodoxy',
  TheScream = 'ultimatum_of_the_scream',
  Spiral = 'ultimatum_of_the_spiral',
  Survival = 'ultimatum_of_survival',
  Ultimatums = 'ultimatum_of_ultimatums',
  Baggage = 'ultimatum_of_baggage',
  Decay = 'ultimatum_of_decay',
  TheEye = 'ultimatum_of_the_eye',
  Loss = 'ultimatum_of_loss',
}

/** In the order of the Chapter One FAQ. */
export const chapterOneUltimatums: Ultimatum[] = [
  Ultimatum.Agony,
  Ultimatum.BrokenPromises,
  Ultimatum.BrokenVeil,
  Ultimatum.Chaos,
  Ultimatum.Disaster,
  Ultimatum.Dread,
  Ultimatum.Exile,
  Ultimatum.Failure,
  Ultimatum.Finality,
  Ultimatum.ForbiddenKnowledge,
  Ultimatum.Hardship,
  Ultimatum.Highlander,
  Ultimatum.Induction,
  Ultimatum.Malevolence,
  Ultimatum.Orthodoxy,
  Ultimatum.TheScream,
  Ultimatum.Spiral,
  Ultimatum.Survival,
  Ultimatum.Ultimatums,
];

/** In the order of the Chapter Two rules. */
export const chapterTwoUltimatums: Ultimatum[] = [
  Ultimatum.Agony,
  Ultimatum.BrokenPromises,
  Ultimatum.BrokenVeil,
  Ultimatum.Chaos,
  Ultimatum.Disaster,
  Ultimatum.Dread,
  Ultimatum.Exile,
  Ultimatum.Failure,
  Ultimatum.Finality,
  Ultimatum.ForbiddenKnowledge,
  Ultimatum.Hardship,
  Ultimatum.Highlander,
  Ultimatum.Induction,
  Ultimatum.Malevolence,
  Ultimatum.Orthodoxy,
  Ultimatum.TheScream,
  Ultimatum.Spiral,
  Ultimatum.Survival,
  Ultimatum.Ultimatums,
  Ultimatum.Baggage,
  Ultimatum.Decay,
  Ultimatum.TheEye,
  Ultimatum.Loss,
];

export const ultimatumCampaignModeOnly: Ultimatum[] = [
  Ultimatum.Finality,
  Ultimatum.Induction,
  Ultimatum.TheScream,
  Ultimatum.Spiral,
  Ultimatum.Survival,
  Ultimatum.Ultimatums,
];

/**
 * The rules list them under Epic Campaign Mode, which carries investigators from one campaign to
 * the next. Their own text doesn't say that they only apply there.
 */
export const ultimatumEpicCampaignModeOnly: Ultimatum[] = [
  Ultimatum.Baggage,
  Ultimatum.Decay,
  Ultimatum.TheEye,
  Ultimatum.Loss,
];

/** The rules call these forbidden: certain to give an imbalanced game. */
export const ultimatumForbidden: Ultimatum[] = [];
