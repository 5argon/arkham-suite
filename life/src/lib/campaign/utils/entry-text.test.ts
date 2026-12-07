import { describe, expect, it } from 'vitest';

import { capitalizeFirst, cleanEntryText, cleanGlyphText, unwrapLinks } from './entry-text';

describe('entry text helpers', () => {
	it('capitalizes a leading letter and leaves leading markup alone', () => {
		expect(capitalizeFirst('the keeper won.')).toBe('The keeper won.');
		expect(capitalizeFirst('[skull] drawn')).toBe('[skull] drawn');
		expect(capitalizeFirst('')).toBe('');
	});

	it('unwraps card and trait links', () => {
		expect(unwrapLinks('a [[Lead]] and [[Lita Chantler]]')).toBe('a Lead and Lita Chantler');
	});

	it('keeps glyph markers for the markup renderer', () => {
		expect(cleanGlyphText('<b>Bold</b>  [[Lead]] [skull] #name#')).toBe(
			'Bold Lead [skull] an investigator'
		);
	});

	it('drops glyph markers from plain entry text', () => {
		expect(cleanEntryText('<i>x</i> [[Lead]] [elder_sign]  y')).toBe('x Lead y');
		expect(cleanEntryText('[[a]] [skull] [[c]]')).toBe('a c');
	});
});
