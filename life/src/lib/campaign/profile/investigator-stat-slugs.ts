/** The URL slugs of the by-stat pages under a profile's `investigators/` page, in nav order. Kept free
 *  of app imports so the route matchers can read it (see `src/params/index.ts`). */
export const INVESTIGATOR_STAT_SLUGS = [
	'willpower',
	'intellect',
	'combat',
	'agility',
	'other'
] as const;
export type InvestigatorStatSlug = (typeof INVESTIGATOR_STAT_SLUGS)[number];
