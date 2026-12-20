import { describe, expect, it } from 'vitest';
import { parseArkhamMarkup } from '@5argon/arkham-life-ui';
import { safeMarkup } from './markup';

describe('safeMarkup', () => {
	it('renders the same as parseArkhamMarkup for campaign text', () => {
		for (const text of [
			'Take <i>Flint</i> along. [skull] **bold** and *italic*',
			'[[Ally]] cards, 2x per round',
			'<b>Fight.</b> [per_investigator]'
		])
			expect(safeMarkup(text)).toBe(parseArkhamMarkup(text));
	});

	it('escapes any other markup', () => {
		expect(safeMarkup('[<img src=x onerror=alert(1)>]')).toBe(
			'[&lt;img src=x onerror=alert(1)&gt;]'
		);
		expect(safeMarkup('<b onclick="x">a</b>')).toBe('&lt;b onclick=&quot;x&quot;&gt;a</b>');
	});
});
