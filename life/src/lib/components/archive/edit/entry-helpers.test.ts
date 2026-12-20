import { describe, expect, it } from 'vitest';

import { toggleEntry } from './entry-helpers';

describe('toggleEntry', () => {
	it('records a key that is absent and removes one that is present', () => {
		const once = toggleEntry([], 'notes', 'notes.a');
		expect(once.map((e) => [e.section, e.key])).toEqual([['notes', 'notes.a']]);

		const twice = toggleEntry(once, 'notes', 'notes.b');
		expect(twice.map((e) => e.key)).toEqual(['notes.a', 'notes.b']);

		expect(toggleEntry(twice, 'notes', 'notes.a').map((e) => e.key)).toEqual(['notes.b']);
	});
});
