import { CARD_SUBPAGE_SLUGS } from '../lib/campaign/profile/card-subpage-slugs.ts';
import { match as playerClass } from './playerClass.ts';

const subpages: readonly string[] = CARD_SUBPAGE_SLUGS;

/** The `[section]` segment under a profile's `cards/` page: a card-type page slug or a card class,
 *  so one route serves both. */
export const match = (param: string): boolean => subpages.includes(param) || playerClass(param);
