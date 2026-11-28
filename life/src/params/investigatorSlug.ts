import { resolveInvestigatorSlug } from '$lib/campaign/profile/profile-slugs';

/** The `[investigator]` segment under a profile's investigators page: an investigator's name slug
 *  (`roland-banks`). Whether the subject played them is the page's business. */
export const match = ((param: string): boolean => resolveInvestigatorSlug(param) !== null);
