import type { DateDetail } from '$lib/campaign/profile/profile-settings';

/** A play's finish date (ms since epoch) as a locale-aware "MMM D, YYYY"; an em dash when unrecorded. */
export function formatFinishDate(ms: number | null | undefined): string {
	return formatPlayDate(ms, 'day');
}

/** A play date with as much as a profile keeps of it: "MMM D, YYYY", "MMM YYYY" or "YYYY"; an em
 *  dash when unrecorded. With `none` there is nothing to show. */
export function formatPlayDate(ms: number | null | undefined, detail: DateDetail): string {
	if (detail === 'none') return '';
	if (ms == null) return '—';
	const d = new Date(ms);
	if (detail === 'year') return String(d.getFullYear());
	return d.toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'short',
		...(detail === 'day' ? { day: 'numeric' } : {})
	});
}
