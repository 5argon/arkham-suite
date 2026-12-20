import type { Card } from '../../type/data/index.js';
import { CardType } from '../../type/game/card-type.js';

export function playerCardsNonCampaignFilter(card: Card): boolean {
  return card.reward || (card.encounterSet === undefined && card.hidden !== true);
}

export function campaignCardsFilter(card: Card): boolean {
  return card.encounterSet !== undefined && card.hidden !== true;
}

export function weaknessesFilter(card: Card): boolean {
  return card.subtypeCode === 'basicweakness' || card.subtypeCode === 'weakness';
}

export function investigatorRestrictedCardsFilter(card: Card): boolean {
  return (
    card.encounterSet === undefined &&
    card.hidden !== true &&
    card.restrictions !== undefined &&
    card.restrictions.investigator.length > 0
  );
}

export function deckbuildingInvestigatorCardsFilter(card: Card): boolean {
  return (
    card.cardType === CardType.Investigator &&
    card.encounterSet === undefined &&
    card.hidden !== true
  );
}

/** Cards any deck could include. Bonded cards are left out by having no level. */
export function deckbuildingPlayerCardsFilter(card: Card): boolean {
  return (
    playerCardsNonCampaignFilter(card) &&
    !deckbuildingInvestigatorCardsFilter(card) &&
    !weaknessesFilter(card) &&
    !investigatorRestrictedCardsFilter(card) &&
    card.xp !== undefined
  );
}
