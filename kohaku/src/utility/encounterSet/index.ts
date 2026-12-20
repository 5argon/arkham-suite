import { EncounterSet } from '../../type/game/encounter-set.js';
import { Product, productCoreSets, productReturnTo } from '../../type/game/product.js';
import {
  coreScenarioNameEncounterSets,
  scenarioExclusiveEncounterSets,
  productEncounterSetsMap,
} from '../../type/game/encounter-set.js';

export function encounterSetToProduct(encounterSet: EncounterSet): Product {
  for (const [product, encounterSets] of Object.entries(productEncounterSetsMap)) {
    if (encounterSets?.includes(encounterSet)) {
      return product as Product;
    }
  }
  throw new Error(`Unknown encounter set: ${encounterSet}`);
}

export function isCoreScenarioNameEncounterSet(encounterSet: EncounterSet): boolean {
  return coreScenarioNameEncounterSets.includes(encounterSet);
}

export function isScenarioExclusiveEncounterSet(encounterSet: EncounterSet): boolean {
  return scenarioExclusiveEncounterSets.includes(encounterSet);
}

export function isReturnToEncounterSet(encounterSet: EncounterSet): boolean {
  const product = encounterSetToProduct(encounterSet);
  return productReturnTo.includes(product);
}

/** Not the ones for a single scenario. */
export function isReturnToCommonEncounterSet(encounterSet: EncounterSet): boolean {
  const product = encounterSetToProduct(encounterSet);
  return productReturnTo.includes(product) && !scenarioExclusiveEncounterSets.includes(encounterSet);
}

export function isCoreEncounterSet(encounterSet: EncounterSet): boolean {
  const product = encounterSetToProduct(encounterSet);
  return productCoreSets.includes(product);
}
