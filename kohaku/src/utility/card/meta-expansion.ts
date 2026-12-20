import { Card, DecodedMeta } from '../../type/index.js';
import { canUse } from './who.js';

export interface ExpandedInvestigator {
  investigator: Card;
  meta: DecodedMeta;
}

/** The investigator under each choice their deck options offer. */
export function expandInvestigatorMetas(investigator: Card): ExpandedInvestigator[] {
  const result: ExpandedInvestigator[] = [];

  if (!investigator.deckOptions) {
    result.push({ investigator, meta: {} });
    return result;
  }

  const factionSelects = investigator.deckOptions.filter((opt) => opt.factionSelect !== undefined);
  const optionSelects = investigator.deckOptions.filter((opt) => opt.optionSelect !== undefined);

  if (factionSelects.length === 0 && optionSelects.length === 0) {
    result.push({ investigator, meta: {} });
    return result;
  }

  if (optionSelects.length > 0) {
    for (const optSelect of optionSelects) {
      for (const option of optSelect.optionSelect ?? []) {
        result.push({
          investigator,
          meta: { optionSelected: option.id },
        });
      }
    }
    return result;
  }

  if (factionSelects.length === 1) {
    const fs = factionSelects[0];
    for (const faction of fs.factionSelect ?? []) {
      result.push({
        investigator,
        meta:
          fs.id === 'faction_1'
            ? { faction1: faction }
            : fs.id === 'faction_2'
              ? { faction2: faction }
              : { factionSelected: faction },
      });
    }
    return result;
  }

  // Each pair of different classes, for Charlie Kane and Parallel Lola Hayes.
  if (factionSelects.length === 2) {
    const fs1 = factionSelects[0].factionSelect ?? [];
    const fs2 = factionSelects[1].factionSelect ?? [];
    for (let i = 0; i < fs1.length; i++) {
      for (let j = i + 1; j < fs2.length; j++) {
        result.push({
          investigator,
          meta: { faction1: fs1[i], faction2: fs2[j] },
        });
      }
    }
    return result;
  }

  result.push({ investigator, meta: {} });
  return result;
}

/** The next choice, or `null` after the last one, which stands for no choice. */
export function cycleInvestigatorMeta(
  investigator: Card,
  currentMeta: DecodedMeta | null | undefined
): DecodedMeta | null {
  const allMetas = expandInvestigatorMetas(investigator);

  if (allMetas.length === 1 && Object.keys(allMetas[0].meta).length === 0) {
    return null;
  }

  if (!currentMeta || Object.keys(currentMeta).length === 0) {
    return allMetas[0].meta;
  }

  const currentIndex = allMetas.findIndex((expanded) =>
    metaEquals(expanded.meta, currentMeta)
  );

  if (currentIndex === -1 || currentIndex === allMetas.length - 1) {
    return null;
  }

  return allMetas[currentIndex + 1].meta;
}

function metaEquals(meta1: DecodedMeta, meta2: DecodedMeta): boolean {
  return (
    meta1.factionSelected === meta2.factionSelected &&
    meta1.optionSelected === meta2.optionSelected &&
    meta1.faction1 === meta2.faction1 &&
    meta1.faction2 === meta2.faction2
  );
}

/** With an empty `meta`, whether any of the choices allows the card. */
export function canUseWithMetaExpansion(
  investigator: Card,
  meta: DecodedMeta,
  card: Card
): boolean {
  const isEmptyMeta = Object.keys(meta).length === 0;

  if (isEmptyMeta) {
    const allMetas = expandInvestigatorMetas(investigator);

    if (allMetas.length === 1 && Object.keys(allMetas[0].meta).length === 0) {
      return canUse(investigator, meta, card);
    }

    return allMetas.some((expanded) => canUse(investigator, expanded.meta, card));
  }

  return canUse(investigator, meta, card);
}
