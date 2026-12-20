/** The rule texts are in `string`: `boonText`. */
export enum Boon {
  Ancients = 'boon_of_the_ancients',
  Athena = 'boon_of_athena',
  Destiny = 'boon_of_destiny',
  Hades = 'boon_of_hades',
  Hermes = 'boon_of_hermes',
  Morrigan = 'boon_of_the_morrigan',
  Nodens = 'boon_of_nodens',
  Osiris = 'boon_of_osiris',
  Persephone = 'boon_of_persephone',
  Thoth = 'boon_of_thoth',
  Wisdom = 'boon_of_wisdom',
  Recovery = 'boon_of_recovery',
  Immortals = 'forbidden_boon_of_the_immortals',
}

/** In the order of the Chapter One FAQ. */
export const chapterOneBoons: Boon[] = [
  Boon.Ancients,
  Boon.Athena,
  Boon.Destiny,
  Boon.Hades,
  Boon.Hermes,
  Boon.Morrigan,
  Boon.Osiris,
  Boon.Persephone,
  Boon.Thoth,
];

/** In the order of the Chapter Two rules. */
export const chapterTwoBoons: Boon[] = [
  Boon.Ancients,
  Boon.Athena,
  Boon.Destiny,
  Boon.Hades,
  Boon.Hermes,
  Boon.Morrigan,
  Boon.Nodens,
  Boon.Osiris,
  Boon.Persephone,
  Boon.Thoth,
  Boon.Wisdom,
  Boon.Recovery,
  Boon.Immortals,
];

export const boonCampaignModeOnly: Boon[] = [Boon.Ancients, Boon.Persephone];

/**
 * The rules list them under Epic Campaign Mode, which carries investigators from one campaign to
 * the next. Their own text doesn't say that they only apply there.
 */
export const boonEpicCampaignModeOnly: Boon[] = [Boon.Wisdom, Boon.Recovery, Boon.Immortals];

/** The rules call these forbidden: certain to give an imbalanced game. */
export const boonForbidden: Boon[] = [Boon.Immortals];
