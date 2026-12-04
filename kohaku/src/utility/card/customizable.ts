import { Card, CustomizationOption, DecodedMeta } from '../../type/index.js';

/**
 * If input card is Customizable, return its actual level when factored in the
 * customizable meta. Otherwise, return the card's level.
 */
export function resolveCustomizableLevel(card: Card, meta: DecodedMeta): Card['xp'] {
  const isCustomizable = card.customizationOptions !== undefined;
  if (!isCustomizable) {
    return card.xp;
  }
  const custMeta = meta.customizableMetas;
  const checkedEntries = custMeta?.filter(
    (x) => x.forCustomizableCard === card.code && x.checked > 0
  );
  if (checkedEntries === undefined || checkedEntries.length === 0) {
    return card.xp;
  }
  const totalChecked = checkedEntries.reduce((acc, x) => acc + x.checked, 0);
  return Math.ceil(totalChecked / 2);
}

/** The options of a customizable card that the meta has every box of. */
function unlockedOptions(card: Card, meta: DecodedMeta): CustomizationOption[] {
  const options = card.customizationOptions;
  if (!options) {
    return [];
  }
  return (meta.customizableMetas ?? [])
    .filter((x) => x.forCustomizableCard === card.code && x.checked > 0)
    .flatMap((entry) => {
      if (options.length <= entry.index) {
        throw new Error(`Customizable card ${card.code} has less options than checked entries.`);
      }
      const option = options[entry.index];
      return entry.checked >= option.xp ? [option] : [];
    });
}

/** The card's tags, with those its unlocked upgrades add. */
export function resolveCustomizableTags(card: Card, meta: DecodedMeta): Card['tags'] {
  const added = unlockedOptions(card, meta).flatMap((option) => option.tags ?? []);
  return added.length > 0 ? [...new Set([...(card.tags ?? []), ...added])] : card.tags;
}

/** The card's traits, with those its unlocked upgrades add. */
export function resolveCustomizableTraits(card: Card, meta: DecodedMeta): Card['traits'] {
  const added = unlockedOptions(card, meta).flatMap((option) => option.traits ?? []);
  return added.length > 0 ? [...new Set([...(card.traits ?? []), ...added])] : card.traits;
}
