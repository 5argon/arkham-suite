/** Colour and emphasis classes that several widgets share, so the same meaning reads the same
 *  everywhere. Spelled out in full so the compiler sees every class name. */

/** A count that is the point of its row (×3, a highscore). */
export const COUNT_ACCENT = 'text-secondary-600 dark:text-secondary-400';

/** A count that is context beside an accented one (Failed beside Succeed). */
export const COUNT_MUTED = 'text-primary-700 dark:text-primary-300';

/** A count of zero beside counts that are not. */
export const COUNT_ZERO = 'text-primary-300 dark:text-primary-600';

/** Something offered but never reached: an ending, an achievement, a row. */
export const UNREACHED = 'opacity-45';

/** Text accents for outcomes and sides, from good to bad, plus two neutral hues for telling sides
 *  apart. */
export const ACCENT = {
	good: 'text-emerald-600 dark:text-emerald-400',
	caution: 'text-amber-600 dark:text-amber-400',
	bad: 'text-red-600 dark:text-red-400',
	sky: 'text-sky-600 dark:text-sky-400',
	violet: 'text-violet-600 dark:text-violet-400'
} as const;

/** A play count pinned to the corner of a tile or cell; the caller positions it. */
export const COUNT_BADGE =
	'bg-primary-600 rounded-full px-1.5 py-0.5 text-[0.65rem] font-bold text-white tabular-nums inline-block min-w-[1.95em] text-center';

/** The line between the rows of a list. */
export const ROW_DIVIDER = 'divide-primary-100 dark:divide-primary-800/60 divide-y';

/** A bordered box grouping related figures inside a widget. */
export const PANEL = 'border-primary-200 dark:border-primary-700 rounded-lg border';

/** The look of a headline figure, at the three sizes widgets use; `StatNumbers` draws the largest. */
export const BIG_NUMBER = {
	lg: 'text-4xl leading-none font-bold text-black tabular-nums dark:text-white',
	md: 'text-2xl leading-none font-bold text-black tabular-nums dark:text-white',
	sm: 'text-lg leading-none font-bold text-black tabular-nums dark:text-white'
} as const;
