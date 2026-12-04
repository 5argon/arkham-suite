import { describe, expect, it } from 'vitest';
import { canonPlayerCards, investigatorIdentities } from '$lib/campaign/decks/card-identity';
import { illustratorItems } from '$lib/campaign/decks/illustrator-views';
import { getAllCards } from '$lib/card-data';
import { ILLUSTRATORS, creditOf } from './illustrators';

const creditsIn = new Set(getAllCards().flatMap((c) => creditOf(c) || []));
const creditsOf = (i: (typeof ILLUSTRATORS)[number]) => i.credits ?? [i.name];

/** Letters without accents, for telling two spellings of a name. */
const plain = (s: string): string =>
	s
		.replaceAll('ł', 'l')
		.normalize('NFKD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase();

/** As arkham.build's `il = "…"` search: the words in order, at most 20 letters between. */
const fuzzy = (needle: string, credit: string): boolean =>
	new RegExp(
		plain(needle)
			.split(/\s+/)
			.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
			.join('.{0,20}')
	).test(plain(credit));

/** Credits that only look like one of the illustrators. */
const OTHERS = ['Dual Brush Studios', 'Lin Bo', 'Rayven Studios', 'Rom'];

describe('illustrators', () => {
	it('are credited by every name listed for them', () => {
		for (const i of ILLUSTRATORS)
			for (const credit of creditsOf(i)) expect(creditsIn, i.name).toContain(credit);
	});

	it('are credited by no other spelling', () => {
		const lastWord = (s: string) => plain(s).split(' ').at(-1);
		const missed = ILLUSTRATORS.flatMap((i) =>
			[...creditsIn]
				.filter((credit) => !creditsOf(i).includes(credit) && !OTHERS.includes(credit))
				.filter((credit) =>
					creditsOf(i).some(
						(own) => lastWord(own) === lastWord(credit) || fuzzy(own, credit) || fuzzy(credit, own)
					)
				)
				.map((credit) => `${i.name}: ${credit}`)
		);
		expect(missed).toEqual([]);
	});

	const nothingRun = { cardStats: {}, investigatorCareers: [] };
	const itemsOf = (name: string, payload: Parameters<typeof illustratorItems>[1] = nothingRun) =>
		illustratorItems(
			ILLUSTRATORS.find((i) => i.name === name)!,
			payload,
			null
		);

	it('show their own printing, lit by a deck with any printing', () => {
		const canon = investigatorIdentities().find((c) => c.code === '01001')!;
		const played = itemsOf('Aleksander Karcz').investigators.map((i) => i.card.code);
		expect(played).toContain('01501');
		expect(played).not.toContain(canon.code);
		expect(itemsOf('Magali Villeneuve').investigators.map((i) => i.card.code)).toContain('01001');

		const deduction = canonPlayerCards().find((c) => c.name === 'Deduction' && !c.xp)!;
		const lit = itemsOf('Robert Laskey', {
			...nothingRun,
			cardStats: { [deduction.code]: { decks: 2, bought: 0 } }
		}).cards.filter((i) => i.iconCount);
		expect(lit.map((i) => i.card.name)).toEqual(['Deduction']);
	});

	it('have each card once', () => {
		for (const i of ILLUSTRATORS) {
			const { cards, investigators } = itemsOf(i.name);
			const codes = [...cards, ...investigators].map((x) => x.card.code);
			expect(new Set(codes).size, i.name).toBe(codes.length);
		}
	});

	it('has a credit for the First Aid (3) with the new art', () => {
		expect(itemsOf('Mauro Dal Bo').cards.map((i) => i.card.code)).toContain('01683');
	});
});
