export enum Boon {
  /** Campaign Mode only. Each investigator begins the campaign with 5 additional experience. */
  Ancients = 'boon_of_the_ancients',
  /** The first time each game you draw the autofail token, you may cancel that token, return it to the chaos bag, and draw another in its place. */
  Athena = 'boon_of_athena',
  /** Before drawing your opening hand, you may search your deck for 1 copy of a card and add it to your hand (this does not change the number of cards in your opening hand). */
  Destiny = 'boon_of_destiny',
  /** Each investigator begins the game with 2 additional resources in their resource pool. */
  Hades = 'boon_of_hades',
  /** Each investigator may take an additional action during their turn, which may only be used to move. */
  Hermes = 'boon_of_hermes',
  /** When a player would add a random basic weakness to their deck during deckbuilding, they instead draw three random basic weaknesses, return one of their choice to the collection, and select one at random from the remaining two. The selected weakness is added to their deck. */
  Morrigan = 'boon_of_the_morrigan',
  /** Hard or Expert difficulty only. While playing, use the “Easy/Standard” side of the scenario reference card. */
  Nodens = 'boon_of_nodens',
  /** The first time each investigator would be defeated in a scenario, after suffering trauma, heal all damage and horror from that investigator. That investigator cannot be damaged until the beginning of their next turn. */
  Osiris = 'boon_of_osiris',
  /** Campaign Mode only. If an investigator is defeated, they gain 3 additional experience. */
  Persephone = 'boon_of_persephone',
  /** Each investigator begins the game with 1 additional card in their opening hand. */
  Thoth = 'boon_of_thoth',
  /** When resetting a surviving investigator's deck between campaigns, that investigator may retain up to 3 experience for each weakness card in their deck (including signature, basic, and campaign weaknesses). */
  Wisdom = 'boon_of_wisdom',
  /** When transferring a surviving investigator to a new campaign, remove up to 2 physical and/or mental trauma from that investigator. */
  Recovery = 'boon_of_recovery',
  /** Do not reset each surviving investigator's deck between campaigns. */
  Immortals = 'forbidden_boon_of_the_immortals',
}

/**
 * Boons listed in the Chapter One FAQ, in display order.
 */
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

/**
 * Boons listed in the Chapter Two rules, in display order.
 */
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

/**
 * Boons that only apply in Campaign Mode
 */
export const boonCampaignModeOnly: Boon[] = [Boon.Ancients, Boon.Persephone];

/**
 * Boons listed for Epic Campaign Mode, which carries investigators from one campaign to the next.
 * They only apply there, though their text doesn't say so: the rules list them under that mode.
 */
export const boonEpicCampaignModeOnly: Boon[] = [Boon.Wisdom, Boon.Recovery, Boon.Immortals];

/**
 * Boons the rules call forbidden: certain to give an imbalanced game.
 */
export const boonForbidden: Boon[] = [Boon.Immortals];
