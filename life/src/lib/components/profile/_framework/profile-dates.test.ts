import { describe, expect, it } from 'vitest';

const sources = import.meta.glob('../**/*.{svelte,ts}', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

/** What turns a date into text: only for dates the profile shows. */
const FORMATTING = /formatFinishDate|dateRangeLabel|toLocaleDateString|new Date\(/;

describe('profileDates', () => {
	it('is how every profile view shows a date, so stripped ones never show', () => {
		const views = Object.entries(sources).filter(([path]) => !path.endsWith('.test.ts'));
		expect(views.length).toBeGreaterThan(100);
		const around = views.filter(
			([, code]) => FORMATTING.test(code) && !code.includes('profileDates(')
		);
		expect(around.map(([path]) => path)).toEqual([]);
	});
});
