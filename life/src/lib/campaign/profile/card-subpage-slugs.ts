/** The URL slugs of the card-type pages under a profile's `cards/` page, in nav order. Kept free of
 *  app imports so the route matchers can read it (see `src/params/index.ts`). */
export const CARD_SUBPAGE_SLUGS = [
	'core',
	'asset',
	'event',
	'skill',
	'keywords',
	'traits',
	'levels',
	'function',
	'extra',
	'illustrator',
	'multi-class'
] as const;
export type CardSubpageSlug = (typeof CARD_SUBPAGE_SLUGS)[number];
