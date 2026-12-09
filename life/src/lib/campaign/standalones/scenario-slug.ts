// The standalone route matcher imports this with plain Node at build time, so it imports nothing.

/** A scenario id as it reads in a URL: hyphens for underscores (`the-eternal-slumber`). */
export const scenarioSlug = (scenario: string): string => scenario.replaceAll('_', '-');
/** The scenario id a URL segment names; empty (no scenario) unless it is written with hyphens. */
export const scenarioFromSlug = (slug: string): string =>
	slug.includes('_') ? '' : slug.replaceAll('-', '_');
