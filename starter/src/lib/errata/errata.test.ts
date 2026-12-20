import { CardType } from '@5argon/arkham-kohaku';
import { describe, expect, it } from 'vitest';

import { errataPatches, guideErrata } from './errata';
import {
	errataTitles,
	erratumCard,
	guideFileName,
	isWide,
	numbersText,
	patchFileName
} from './errata-titles';
import { textBox } from './text-box';

describe('errata patch cards', () => {
	it('say what they patch, since that decides how the patch lies under it', () => {
		for (const patch of errataPatches) {
			for (const on of patch.errata.flatMap((erratum) => erratum.cards)) {
				expect(erratumCard(on).cardType, on.code).toBe(patch.patches);
			}
		}
	});

	it('show the side of an act or agenda that they name', () => {
		const cards = errataPatches.flatMap(({ errata }) => errata.flatMap((erratum) => erratum.cards));
		for (const { code, name = '', back = false } of cards) {
			const side = /^(?:Act|Agenda) \d([a-d])—/.exec(name)?.[1];
			if (side !== undefined) expect(back, code).toBe(side === 'b' || side === 'd');
		}
	});

	it('are for types of cards whose text box is known, to blur it on the back', () => {
		for (const { patches, errata } of errataPatches) {
			for (const on of errata.flatMap((erratum) => erratum.cards)) {
				expect(textBox(patches, on), on.code).toMatch(/^polygon/);
			}
		}
	});

	it('are wide for acts and agendas only', () => {
		for (const patch of errataPatches) {
			const wide = patch.patches === CardType.Act || patch.patches === CardType.Agenda;
			expect(isWide(patch), patchFileName(patch)).toBe(wide);
		}
	});

	it('are about encounter cards, not player cards or the rewards that become one', () => {
		for (const { errata } of errataPatches) {
			for (const on of errata.flatMap((erratum) => erratum.cards)) {
				expect(erratumCard(on).encounterSet, on.code).toBeDefined();
				expect(erratumCard(on).text ?? '', on.code).not.toMatch(/^Reward\./);
			}
		}
	});

	it('have first pages only of guides in the list, named after the product', () => {
		const products = guideErrata.map(({ product }) => `./guide-pages/${product}.webp`);
		const pages = Object.keys(import.meta.glob('./guide-pages/*'));
		expect(pages.length).toBeGreaterThan(0);
		for (const page of pages) expect(products).toContain(page);
	});

	it('each have a file name of their own', () => {
		const names = [...errataPatches.map(patchFileName), ...guideErrata.map(guideFileName)];
		expect(new Set(names).size).toBe(names.length);
		for (const name of names) expect(name).toMatch(/^G?\d\d-[A-Z]+-[^/\\:*?"<>|…—]+$/);
	});

	it('name each card once, with all of its numbers', () => {
		const text = (codes: string[]) =>
			errataTitles(codes.map((code) => ({ code }))).map(
				({ name, numbers }) => `${name} ${numbersText(numbers)}`
			);
		expect(text(['03178', '03179', '03180', '03181'])).toEqual(['Patient Confinement 178–181']);
		expect(text(['02097', '02098'])).toEqual(['O’Bannion’s Thug 97', 'Mobster 98']);
		expect(text(['03130', '03132'])).toEqual(['Historical Society 130 & 132']);
		expect(numbersText(['27a', '27b', '28a', '28b'])).toBe('27a, 27b, 28a & 28b');
	});
});
