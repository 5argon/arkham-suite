import { describe, expect, it } from 'vitest';
import { formatFinishDate, formatPlayDate } from './format-date';

describe('play dates', () => {
	const march = new Date(2024, 2, 15).getTime();

	it('show as much as the profile keeps', () => {
		expect(formatPlayDate(march, 'day')).toBe(formatFinishDate(march));
		expect(formatPlayDate(march, 'day')).toMatch(/15/);
		expect(formatPlayDate(march, 'month')).toMatch(/2024/);
		expect(formatPlayDate(march, 'month')).not.toMatch(/15/);
		expect(formatPlayDate(march, 'year')).toBe('2024');
		expect(formatPlayDate(march, 'none')).toBe('');
	});

	it('read the same month on any clock once moved to the start of it', () => {
		// What stripping leaves: the 1st at noon UTC.
		expect(formatPlayDate(Date.UTC(2024, 2, 1, 12), 'month')).toBe(formatPlayDate(march, 'month'));
	});

	it('show a dash when unrecorded', () => {
		expect(formatPlayDate(null, 'year')).toBe('—');
	});
});
