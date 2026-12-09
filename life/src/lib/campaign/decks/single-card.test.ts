import { describe, expect, it } from 'vitest';
import type { DeckHistoryEntry } from '$lib/profile/profile-types';
import {
	decksRunningCard,
	difficultyShares,
	memberUsage,
	purchaseTiming,
	removalTiming,
	xpBand
} from './single-card';

const CARD = '01020';

/** A listed campaign deck with just what the single card page reads. */
function deck(id: string, over: Partial<DeckHistoryEntry> = {}): DeckHistoryEntry {
	return {
		id,
		campaignId: `c-${id}`,
		source: 'campaign',
		investigator: '01001',
		class: 'guardian',
		upgrades: 0,
		xp: 0,
		totals: { withList: 1 },
		cards: [CARD],
		name: null,
		date: null,
		campaign: {
			title: null,
			campaignCode: 'core',
			difficulty: 'standard',
			playerCount: 1
		},
		outcome: null,
		difficulty: null,
		...over
	} as DeckHistoryEntry;
}

describe('a single card page', () => {
	it('bands XP at 10, 20 and 30', () => {
		expect([0, 9, 10, 19, 20, 29, 30, 55].map(xpBand)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
	});

	it('reads only the listed decks that ran the card', () => {
		const history = [
			deck('a'),
			deck('b', { cards: [] }),
			deck('c', { campaign: null, cards: [] }),
			deck('d', { campaign: null, source: 'detached' })
		];
		expect(decksRunningCard(history, CARD).map((d) => d.id)).toEqual(['a', 'd']);
	});

	it('bands each removal by the XP spent by the version that dropped it', () => {
		const decks = [
			deck('kept'),
			deck('early', { earnedXp: [0, 5, 12], cardsOut: { [CARD]: 1 } }),
			deck('late', { earnedXp: [0, 12, 31], cardsOut: { [CARD]: 2 } })
		];
		const t = removalTiming(decks, CARD);
		expect(t.kept.map((d) => d.id)).toEqual(['kept']);
		expect(t.removed.map((d) => d.id)).toEqual(['early', 'late']);
		expect(t.bands.map((b) => b.map((d) => d.id))).toEqual([['early'], [], [], ['late']]);
	});

	it('bands each purchase by the XP spent by the version that brought it in', () => {
		const decks = [deck('start'), deck('bought', { earnedXp: [0, 4, 14], cardsIn: { [CARD]: 2 } })];
		const t = purchaseTiming(decks, CARD);
		expect(t.bought.map((d) => d.id)).toEqual(['bought']);
		expect(t.bands.map((b) => b.length)).toEqual([0, 1, 0, 0]);
	});

	it('shares each tracked difficulty played among the decks played on it', () => {
		const history = [
			deck('a'),
			deck('b', { cards: ['01021'] }),
			deck('c', { campaign: { ...deck('x').campaign!, difficulty: 'hard' } })
		];
		const shares = difficultyShares(history, CARD, ['easy', 'standard', 'hard']);
		expect(shares.map((s) => [s.difficulty, s.withCard.length, s.decks.length])).toEqual([
			['standard', 1, 2],
			['hard', 1, 1]
		]);
	});

	it("ranks a play group's members by their decks that ran the card, unused members last", () => {
		const history = [
			deck('a', { member: 1 }),
			deck('b', { member: 1 }),
			deck('c', { member: 0 }),
			deck('d', { member: 0, cards: [] }),
			deck('e', { member: 0, cards: [], investigator: '01002' })
		];
		const usage = memberUsage(history, CARD, 3, (d) => d.investigator === '01001');
		expect(usage.map((u) => [u.member, u.withCard.length, u.decks.length])).toEqual([
			[1, 2, 2],
			[0, 1, 2],
			[2, 0, 0]
		]);
	});
});
