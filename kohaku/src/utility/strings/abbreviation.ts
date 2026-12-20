import { Campaign } from '../../type/index.js';
import { Product } from '../../type/game/product.js';

/** Mostly as the community abbreviates them. */
export function campaignAbbreviation(campaign: Campaign): string {
  return campaign;
}

export function getConsolidatedProductAbbreviation(product: Product): string {
  if (product === Product.CoreSet) {
    return Product.RevisedCoreSet;
  }
  return product;
}
