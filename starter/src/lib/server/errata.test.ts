import { readdirSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { errataPatches, guideErrata } from '$lib/errata/errata';

import { errataVersions } from './errata';

describe('errata page', () => {
	const versions = errataVersions();
	const cards = versions.flatMap((version) => version.cards);

	it('has every card once, the newest version first', () => {
		expect(cards).toHaveLength(errataPatches.length + guideErrata.length);
		const citations = versions.map(({ citation }) => citation);
		expect(citations.at(-1)).toBe('faq-1.1');
		expect(citations.indexOf('faq-1.4')).toBeGreaterThan(citations.indexOf('faq-2.5'));
		expect(citations.indexOf('faq-2.5')).toBeGreaterThan(citations.indexOf('grimoire-1.2'));
	});

	it('has the pictures of all of them, which `yarn render:errata` draws', () => {
		const folder = '/image/custom/errata/card/';
		const drawn = readdirSync(`static${folder}`).map((name) => folder + name);
		const shown = cards.flatMap(({ front, back }) => [front.path, back.path]);
		expect(shown.sort()).toEqual(drawn.sort());
	});
});
