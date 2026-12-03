import { INVESTIGATOR_STAT_SLUGS } from '../lib/campaign/profile/investigator-stat-slugs.ts';

const stats: readonly string[] = INVESTIGATOR_STAT_SLUGS;

/** The `[stat]` segment under a profile's investigators page: a skill, or `other`. */
export const match = (param: string): boolean => stats.includes(param);
